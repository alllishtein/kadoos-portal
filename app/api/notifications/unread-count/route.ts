import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { getUnreadCount } from "@/lib/services/notifications/unread";

export async function GET() {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const count = await getUnreadCount(gate.actor.id);
    return NextResponse.json({ count });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
