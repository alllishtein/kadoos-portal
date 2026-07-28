import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { listInboxForActor } from "@/lib/services/messenger/rooms/inbox";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { searchParams } = new URL(request.url);
    const takeRaw = searchParams.get("take");
    const skipRaw = searchParams.get("skip");
    const take = takeRaw ? Math.min(Number(takeRaw) || 50, 100) : 50;
    const skip = skipRaw ? Math.max(Number(skipRaw) || 0, 0) : 0;

    const rooms = await listInboxForActor(authResult.actor, { take, skip });
    return NextResponse.json(
      { rooms },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
