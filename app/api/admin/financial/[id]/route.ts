import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import {
  getTransaction,
  updateTransaction,
} from "@/lib/services/financial/transactions";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const transaction = await getTransaction(authResult.actor, id);
    return NextResponse.json({ transaction });
  } catch (error) {
    return financeErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const transaction = await updateTransaction(authResult.actor, id, body);
    return NextResponse.json({ transaction });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
