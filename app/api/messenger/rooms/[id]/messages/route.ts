import { NextResponse } from "next/server";

import {
  messengerErrorResponse,
  requireApiActor,
} from "@/lib/api/messenger";
import { listMessages } from "@/lib/services/messenger/messages/list";
import { sendMessage } from "@/lib/services/messenger/messages/send";
import { sendMessageSchema } from "@/lib/validations/messenger";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const takeRaw = searchParams.get("take");
    const before = searchParams.get("before")?.trim() || undefined;
    const take = takeRaw ? Math.min(Number(takeRaw) || 50, 100) : 50;

    const result = await listMessages(id, authResult.actor, { take, before });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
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
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const message = await sendMessage(authResult.actor, id, parsed.data);
    return NextResponse.json(
      { message },
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    return messengerErrorResponse(error);
  }
}
