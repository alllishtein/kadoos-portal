import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { updateTransactionNote } from "@/lib/services/financial/notes";

type Ctx = { params: Promise<{ id: string; noteId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, noteId } = await context.params;
    const body: unknown = await request.json();
    const transaction = await updateTransactionNote(
      authResult.actor,
      id,
      noteId,
      body,
    );
    return NextResponse.json({ transaction });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
