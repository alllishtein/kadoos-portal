import { NextResponse } from "next/server";

import { isDispatchEnabled } from "@/lib/services/notifications/dispatch/config";
import { processDispatchBatch } from "@/lib/services/notifications/dispatch/process";
import { emptyDispatchStats } from "@/lib/services/notifications/dispatch/types";
import { dispatchBatchSchema } from "@/lib/validations/notifications";

function verifyCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  return auth.slice(7) === secret;
}

export async function POST(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (!isDispatchEnabled()) {
    const stats = emptyDispatchStats();
    return NextResponse.json({ ...stats, skipped: 1, disabled: true });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = dispatchBatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "VALIDATION" }, { status: 400 });
    }

    const stats = await processDispatchBatch({
      batchSize: parsed.data.batchSize,
      channel: parsed.data.channel,
    });
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[cron.notifications.dispatch]", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
