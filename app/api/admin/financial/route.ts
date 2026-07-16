import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { listTransactions } from "@/lib/services/financial/queries";
import { createTransaction } from "@/lib/services/financial/transactions";

export async function GET(request: Request) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const filters = Object.fromEntries(searchParams.entries());
    const result = await listTransactions(authResult.actor, filters);
    return NextResponse.json(result);
  } catch (error) {
    return financeErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const transaction = await createTransaction(authResult.actor, body);
    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
