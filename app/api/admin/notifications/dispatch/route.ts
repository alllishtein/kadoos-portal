import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { runDispatchAsAdmin } from "@/lib/services/notifications/dispatch/run";

export async function POST(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const body = await request.json().catch(() => ({}));
    const stats = await runDispatchAsAdmin(gate.actor, body);
    return NextResponse.json(stats);
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
