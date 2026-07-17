import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { getPayrollRun } from "@/lib/services/payroll/runs/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const run = await getPayrollRun(gate.actor, id);
    return NextResponse.json({ run });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
