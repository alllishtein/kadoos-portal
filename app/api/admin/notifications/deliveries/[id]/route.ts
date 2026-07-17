import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { getDeliveryDetail } from "@/lib/services/notifications/deliveries/detail";

const NO_STORE = { "Cache-Control": "private, no-store" };

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) {
    gate.response.headers.set("Cache-Control", "private, no-store");
    return gate.response;
  }

  try {
    const { id } = await context.params;
    const data = await getDeliveryDetail(gate.actor, id);
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    const response = notificationsErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
