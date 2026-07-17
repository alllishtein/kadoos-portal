import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { approvePayrollRun } from "@/lib/services/payroll/runs/approve";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const run = await approvePayrollRun(gate.actor, id);
    return NextResponse.json({ run });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
