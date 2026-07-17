import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { getFinanceReports } from "@/lib/services/financial/reports";

export async function GET(request: Request) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const reports = await getFinanceReports(authResult.actor, filters);
    return NextResponse.json({ reports });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
