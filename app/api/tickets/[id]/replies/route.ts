import { NextResponse } from "next/server";

import { requireApiActor, ticketErrorResponse } from "@/lib/api/tickets";
import { addTicketReply } from "@/lib/services/tickets/replies";
import { addTicketReplySchema } from "@/lib/validations/tickets";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = addTicketReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const ticket = await addTicketReply(authResult.actor, id, parsed.data);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    return ticketErrorResponse(error);
  }
}
