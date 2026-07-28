import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { updateRoom } from "@/lib/services/messenger/rooms/update";
import { updateChatRoomSchema } from "@/lib/validations/messenger";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateChatRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const room = await updateRoom(id, authResult.actor, parsed.data);
    return NextResponse.json(
      { room },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
