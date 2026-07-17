import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  deletePayrollLineItem,
  updatePayrollLineItem,
} from "@/lib/services/payroll/runs/adjust";

type Ctx = {
  params: Promise<{ id: string; lineId: string; itemId: string }>;
};

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, lineId, itemId } = await ctx.params;
    const body: unknown = await request.json();
    const line = await updatePayrollLineItem(
      gate.actor,
      id,
      lineId,
      itemId,
      body,
    );
    return NextResponse.json({ line });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, lineId, itemId } = await ctx.params;
    const line = await deletePayrollLineItem(gate.actor, id, lineId, itemId);
    return NextResponse.json({ line });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
