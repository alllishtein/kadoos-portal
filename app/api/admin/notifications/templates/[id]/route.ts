import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import {
  getTemplate,
  patchTemplate,
} from "@/lib/services/notifications/templates";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const { id } = await ctx.params;
    const data = await getTemplate(gate.actor, id);
    return NextResponse.json({ data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const { id } = await ctx.params;
    const body = await request.json();
    const data = await patchTemplate(gate.actor, id, body);
    return NextResponse.json({ data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
