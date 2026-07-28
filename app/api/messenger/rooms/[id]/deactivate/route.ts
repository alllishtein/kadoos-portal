import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { deactivateRoom } from "@/lib/services/messenger/rooms/deactivate";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const room = await deactivateRoom(id, authResult.actor);
    return NextResponse.json(
      { room },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
