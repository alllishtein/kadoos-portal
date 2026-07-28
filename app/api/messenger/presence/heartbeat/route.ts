import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { assertMessengerAccess } from "@/lib/services/messenger/permissions";
import { heartbeat } from "@/lib/services/messenger/presence";

export const dynamic = "force-dynamic";

export async function POST() {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    await assertMessengerAccess(authResult.actor);
    const presence = await heartbeat(authResult.actor.id);
    return NextResponse.json(
      { presence },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
