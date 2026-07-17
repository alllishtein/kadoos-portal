import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { getHistoricalPayrollReport } from "@/lib/services/payroll/reports/summary";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(
      await getHistoricalPayrollReport(gate.actor, filters),
    );
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
