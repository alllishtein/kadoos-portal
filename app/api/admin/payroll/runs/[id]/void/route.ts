import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { voidPayrollRun } from "@/lib/services/payroll/runs/void";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json().catch(() => ({}));
    const run = await voidPayrollRun(gate.actor, id, body);
    return NextResponse.json({ run });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
