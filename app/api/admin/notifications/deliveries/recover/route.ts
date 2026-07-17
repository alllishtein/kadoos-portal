import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { recoverDeliveries } from "@/lib/services/notifications/deliveries/operations";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) {
    gate.response.headers.set("Cache-Control", "private, no-store");
    return gate.response;
  }

  try {
    const body = await request.json().catch(() => ({}));
    const data = await recoverDeliveries(gate.actor, body);
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    const response = notificationsErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
