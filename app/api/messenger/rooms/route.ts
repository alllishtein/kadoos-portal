import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { createChatRoom } from "@/lib/services/messenger/rooms/create";
import { listRoomsForActor } from "@/lib/services/messenger/rooms/list";
import { createChatRoomSchema } from "@/lib/validations/messenger";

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

    const rooms = await listRoomsForActor(authResult.actor, { take, skip });
    return NextResponse.json(
      { rooms },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const body: unknown = await request.json();
    const parsed = createChatRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const room = await createChatRoom(authResult.actor, parsed.data);
    return NextResponse.json(
      { room },
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
