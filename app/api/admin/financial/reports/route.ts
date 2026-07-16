import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { getFinanceReports } from "@/lib/services/financial/reports";

export async function GET() {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const reports = await getFinanceReports(authResult.actor);
    return NextResponse.json({ reports });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
