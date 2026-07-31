import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { getCashflowForecast } from "@/lib/services/financial/forecast";

export async function GET() {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const forecast = await getCashflowForecast(authResult.actor);
    return NextResponse.json({ forecast });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
