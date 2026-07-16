import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import {
  listTemplates,
  upsertTemplate,
} from "@/lib/services/notifications/templates";

export async function GET() {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const data = await listTemplates(gate.actor);
    return NextResponse.json({ items: data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const body = await request.json();
    const data = await upsertTemplate(gate.actor, body);
    return NextResponse.json({ data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
