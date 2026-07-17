import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  createCompensationProfile,
  listCompensationProfiles,
} from "@/lib/services/payroll/compensation";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const employeeId = new URL(request.url).searchParams.get("employeeId");
    if (!employeeId) {
      return NextResponse.json(
        { error: "VALIDATION", message: "employeeId required" },
        { status: 400 },
      );
    }
    const items = await listCompensationProfiles(gate.actor, employeeId);
    return NextResponse.json({ items });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const body: unknown = await request.json();
    const profile = await createCompensationProfile(gate.actor, body);
    return NextResponse.json({ profile }, { status: 201 });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
