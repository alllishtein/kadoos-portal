import { NextResponse } from "next/server";

import { requireApiActor, ticketErrorResponse } from "@/lib/api/tickets";
import { canMutateTicketStatus } from "@/lib/services/crm/visibility";
import { updateTicketStatus } from "@/lib/services/tickets/tickets";
import { updateTicketStatusSchema } from "@/lib/validations/tickets";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireApiActor();
  if (!authResult.ok) return authResult.response;

  if (!(await canMutateTicketStatus(authResult.actor))) {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "دسترسی مجاز نیست." },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateTicketStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const ticket = await updateTicketStatus(authResult.actor, id, parsed.data);
    return NextResponse.json({ ticket });
  } catch (error) {
    return ticketErrorResponse(error);
  }
}
