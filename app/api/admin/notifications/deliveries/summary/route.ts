import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { getDeliverySummary } from "@/lib/services/notifications/deliveries/summary";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) {
    gate.response.headers.set("Cache-Control", "private, no-store");
    return gate.response;
  }

  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const data = await getDeliverySummary(gate.actor, filters);
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (error) {
    const response = notificationsErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
