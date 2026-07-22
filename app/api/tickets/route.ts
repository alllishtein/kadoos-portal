import { NextResponse } from "next/server";

import { requireApiActor, ticketErrorResponse } from "@/lib/api/tickets";
import { canCreateTicket } from "@/lib/services/crm/visibility";
import {
  createTicket,
  listTickets,
} from "@/lib/services/tickets/tickets";
import { createTicketSchema } from "@/lib/validations/tickets";

export async function GET(request: Request) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { searchParams } = new URL(request.url);
    const takeRaw = searchParams.get("take");
    const skipRaw = searchParams.get("skip");
    const take = takeRaw ? Math.min(Number(takeRaw) || 50, 100) : 50;
    const skip = skipRaw ? Math.max(Number(skipRaw) || 0, 0) : 0;
    const q = searchParams.get("q")?.trim() || undefined;
    const statusRaw = searchParams.get("status");
    const status =
      statusRaw === "OPEN" ||
      statusRaw === "PENDING" ||
      statusRaw === "CLOSED"
        ? statusRaw
        : undefined;

    const tickets = await listTickets(authResult.actor, {
      take,
      skip,
      q,
      status,
    });
    return NextResponse.json({ tickets });
  } catch (error) {
    return ticketErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  if (!(await canCreateTicket(authResult.actor))) {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "دسترسی مجاز نیست." },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = createTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const ticket = await createTicket(authResult.actor, parsed.data);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    return ticketErrorResponse(error);
  }
}
