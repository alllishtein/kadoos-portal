import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { listMyPayrollHistory } from "@/lib/services/payroll/employee/queries";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;

  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const result = await listMyPayrollHistory(gate.actor, filters);
    return NextResponse.json(result);
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
