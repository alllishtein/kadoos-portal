import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  getCompensationProfile,
  updateCompensationProfile,
} from "@/lib/services/payroll/compensation";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const profile = await getCompensationProfile(gate.actor, id);
    return NextResponse.json({ profile });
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
    const profile = await updateCompensationProfile(gate.actor, id, body);
    return NextResponse.json({ profile });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
