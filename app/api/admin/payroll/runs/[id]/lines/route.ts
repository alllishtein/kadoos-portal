import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { listPayrollRunLines } from "@/lib/services/payroll/runs/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const result = await listPayrollRunLines(gate.actor, id, filters);
    return NextResponse.json(result);
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
