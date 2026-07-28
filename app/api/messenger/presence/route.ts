import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { assertMessengerAccess } from "@/lib/services/messenger/permissions";
import { getPresenceBatch } from "@/lib/services/messenger/presence";

export const dynamic = "force-dynamic";

const MAX_BATCH = 50;

export async function GET(request: Request) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    await assertMessengerAccess(authResult.actor);

    const { searchParams } = new URL(request.url);
    const raw = searchParams.get("userIds")?.trim() ?? "";
    const userIds = raw
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, MAX_BATCH);

    if (userIds.length === 0) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const presence = await getPresenceBatch(userIds);
    return NextResponse.json(
      { presence },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
