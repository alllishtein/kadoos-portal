import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { getAdvanceRecoveryRegister } from "@/lib/services/payroll/reports/advances";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(
      await getAdvanceRecoveryRegister(gate.actor, filters),
    );
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
