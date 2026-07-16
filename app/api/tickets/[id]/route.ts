import { NextResponse } from "next/server";

import { requireApiActor, ticketErrorResponse } from "@/lib/api/tickets";
import { getTicket } from "@/lib/services/tickets/tickets";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const ticket = await getTicket(authResult.actor, id);
    return NextResponse.json({ ticket });
  } catch (error) {
    return ticketErrorResponse(error);
  }
}
