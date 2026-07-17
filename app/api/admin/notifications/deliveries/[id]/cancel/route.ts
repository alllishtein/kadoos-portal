import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { cancelDelivery } from "@/lib/services/notifications/deliveries/operations";

const NO_STORE = { "Cache-Control": "private, no-store" };

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) {
    gate.response.headers.set("Cache-Control", "private, no-store");
    return gate.response;
  }

  try {
    const { id } = await context.params;
    const data = await cancelDelivery(gate.actor, id);
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    const response = notificationsErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
