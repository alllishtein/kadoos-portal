import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import {
  addMember,
  listRoomMembers,
  removeMember,
} from "@/lib/services/messenger/rooms/members";
import {
  chatRoomMemberSchema,
  removeChatRoomMemberSchema,
} from "@/lib/validations/messenger";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const members = await listRoomMembers(authResult.actor, id);
    return NextResponse.json(
      { members },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = chatRoomMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const member = await addMember(id, authResult.actor, parsed.data);
    return NextResponse.json(
      { member },
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const queryUserId = searchParams.get("userId")?.trim();

    let userId = queryUserId;
    if (!userId) {
      const body: unknown = await request.json().catch(() => null);
      const parsed = removeChatRoomMemberSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
          { status: 400 },
        );
      }
      userId = parsed.data.userId;
    }

    await removeMember(id, authResult.actor, userId);
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
