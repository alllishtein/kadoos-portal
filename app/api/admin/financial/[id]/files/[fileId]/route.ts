import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { deleteTransactionFile } from "@/lib/services/financial/files";

type Ctx = { params: Promise<{ id: string; fileId: string }> };

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, fileId } = await context.params;
    const transaction = await deleteTransactionFile(
      authResult.actor,
      id,
      fileId,
    );
    return NextResponse.json({ transaction });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
