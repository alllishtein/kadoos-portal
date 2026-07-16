import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { markAllNotificationsRead } from "@/lib/services/notifications/queries";

export async function POST() {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const data = await markAllNotificationsRead(gate.actor);
    return NextResponse.json(data);
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
