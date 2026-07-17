import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  getEmployee,
  updateEmployee,
} from "@/lib/services/payroll/employees";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const employee = await getEmployee(gate.actor, id);
    return NextResponse.json({ employee });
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
    const employee = await updateEmployee(gate.actor, id, body);
    return NextResponse.json({ employee });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
