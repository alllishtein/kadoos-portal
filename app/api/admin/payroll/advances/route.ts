import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { createAdvance, listAdvances } from "@/lib/services/payroll/advances";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(new URL(request.url).searchParams.entries());
    const result = await listAdvances(gate.actor, filters);
    return NextResponse.json(result);
  } catch (error) {
    return payrollErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const body: unknown = await request.json();
    const advance = await createAdvance(gate.actor, body);
    return NextResponse.json({ advance }, { status: 201 });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
