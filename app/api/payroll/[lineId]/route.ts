import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { getMyPayrollLine } from "@/lib/services/payroll/employee/queries";

type Ctx = { params: Promise<{ lineId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;

  try {
    const { lineId } = await ctx.params;
    const line = await getMyPayrollLine(gate.actor, lineId, { source: "API" });
    return NextResponse.json({ line });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
