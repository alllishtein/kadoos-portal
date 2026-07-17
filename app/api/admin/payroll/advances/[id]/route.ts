import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { updateAdvance } from "@/lib/services/payroll/advances";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const advance = await updateAdvance(gate.actor, id, body);
    return NextResponse.json({ advance });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
