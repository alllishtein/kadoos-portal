import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { listNotifications } from "@/lib/services/notifications/queries";

export async function GET(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const url = new URL(request.url);
    const raw = {
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
    };
    const data = await listNotifications(gate.actor, raw);
    return NextResponse.json(data);
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
