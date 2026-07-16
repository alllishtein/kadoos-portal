import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { voidTransaction } from "@/lib/services/financial/transactions";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const transaction = await voidTransaction(authResult.actor, id);
    return NextResponse.json({ transaction });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
