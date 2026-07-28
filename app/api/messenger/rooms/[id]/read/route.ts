import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import {
  markDeliveredForActor,
  markReadForActor,
} from "@/lib/services/messenger/messages/receipts";
import { markReadSchema } from "@/lib/validations/messenger";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id: roomId } = await context.params;
    const body: unknown = await request.json();
    const parsed = markReadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const readResult = await markReadForActor(
      authResult.actor,
      roomId,
      parsed.data.upToMessageId,
    );
    const deliveredResult = await markDeliveredForActor(
      authResult.actor,
      roomId,
    );

    return NextResponse.json(
      {
        read: readResult,
        delivered: deliveredResult,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
