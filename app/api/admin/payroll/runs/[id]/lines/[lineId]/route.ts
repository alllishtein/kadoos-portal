import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { updatePayrollLineNotes } from "@/lib/services/payroll/runs/adjust";
import { getPayrollRunLine } from "@/lib/services/payroll/runs/queries";

type Ctx = { params: Promise<{ id: string; lineId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, lineId } = await ctx.params;
    const line = await getPayrollRunLine(gate.actor, id, lineId);
    return NextResponse.json({ line });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, lineId } = await ctx.params;
    const body: unknown = await request.json();
    const line = await updatePayrollLineNotes(gate.actor, id, lineId, body);
    return NextResponse.json({ line });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
