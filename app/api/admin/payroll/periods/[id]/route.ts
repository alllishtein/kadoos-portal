import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  getPeriod,
  updatePeriod,
} from "@/lib/services/payroll/periods";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const period = await getPeriod(gate.actor, id);
    return NextResponse.json({ period });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const period = await updatePeriod(gate.actor, id, body);
    return NextResponse.json({ period });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
