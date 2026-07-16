import { NextResponse } from "next/server";

import {
  notificationsErrorResponse,
  requireNotificationsActor,
} from "@/lib/api/notifications";
import {
  getPreferenceMatrix,
  updatePreferences,
} from "@/lib/services/notifications/preferences";

export async function GET() {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const data = await getPreferenceMatrix(gate.actor);
    return NextResponse.json({ items: data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  const gate = await requireNotificationsActor();
  if (!gate.ok) return gate.response;

  try {
    const body = await request.json();
    const data = await updatePreferences(gate.actor, body);
    return NextResponse.json({ items: data });
  } catch (error) {
    return notificationsErrorResponse(error);
  }
}
