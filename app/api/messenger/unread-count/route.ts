import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { getUnreadCount } from "@/lib/services/messenger/messages/receipts";
import { assertMessengerAccess } from "@/lib/services/messenger/permissions";

export const dynamic = "force-dynamic";

export async function GET() {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    await assertMessengerAccess(authResult.actor);
    const count = await getUnreadCount(authResult.actor.id);
    return NextResponse.json(
      { count },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
