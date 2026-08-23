import { NextResponse } from "next/server";
import { z } from "zod";

import { dispatchDueTaskReminders } from "@/lib/services/tasks/reminders";
import { dispatchDueTeamTaskReminders } from "@/lib/services/team-tasks/reminders";

/** Same CRON_SECRET bearer check as notifications/dispatch and tickets/sla-sweep. */
function verifyCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  return auth.slice(7) === secret;
}

const bodySchema = z.object({
  batchSize: z.coerce.number().int().min(1).max(500).optional(),
});

/**
 * Tasks M2 — due reminder scan → TASK_REMINDER emit → stamp reminderSentAt.
 * Ops: schedule every 1–5 minutes alongside notifications/dispatch.
 */
export async function POST(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "VALIDATION" }, { status: 400 });
    }

    const personal = await dispatchDueTaskReminders({
      batchSize: parsed.data.batchSize,
    });
    const team = await dispatchDueTeamTaskReminders({
      batchSize: parsed.data.batchSize,
    });
    return NextResponse.json({ ...personal, team });
  } catch (error) {
    console.error("[cron.tasks.remind]", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
