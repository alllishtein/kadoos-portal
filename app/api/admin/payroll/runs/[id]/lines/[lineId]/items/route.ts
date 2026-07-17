import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { addPayrollLineItem } from "@/lib/services/payroll/runs/adjust";

type Ctx = { params: Promise<{ id: string; lineId: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, lineId } = await ctx.params;
    const body: unknown = await request.json();
    const line = await addPayrollLineItem(gate.actor, id, lineId, body);
    return NextResponse.json({ line }, { status: 201 });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
