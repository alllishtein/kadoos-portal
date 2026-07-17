import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import { createPayrollRun } from "@/lib/services/payroll/runs/create";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const result = await listPayrollRuns(gate.actor, filters);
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
    const run = await createPayrollRun(gate.actor, body);
    return NextResponse.json({ run }, { status: 201 });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
