import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { snoozeTeamTask } from "@/lib/services/team-tasks/snooze";
import {
  parseOptionalDate,
  snoozeTeamTaskSchema,
} from "@/lib/validations/team-tasks";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json().catch(() => ({}));
    const parsed = snoozeTeamTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }
    const task = await snoozeTeamTask(authResult.actor, id, {
      preset: parsed.data.preset,
      reminderAt: parseOptionalDate(parsed.data.reminderAt),
    });
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
