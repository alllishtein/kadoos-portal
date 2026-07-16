import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import { markNotificationRead } from "@/lib/services/notifications/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, ctx: Ctx) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const { id } = await ctx.params;
    const data = await markNotificationRead(gate.actor, id);
    return NextResponse.json({ data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
