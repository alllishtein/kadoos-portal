import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { getFinanceCounters } from "@/lib/services/financial/queries";

export async function GET() {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const counters = await getFinanceCounters(authResult.actor);
    return NextResponse.json({ counters });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
