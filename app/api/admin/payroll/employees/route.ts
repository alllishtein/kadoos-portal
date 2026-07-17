import { NextResponse } from "next/server";

import { payrollErrorResponse, requirePayrollActor } from "@/lib/api/payroll";
import {
  createEmployee,
  listEligibleUsers,
  listEmployees,
} from "@/lib/services/payroll/employees";

export async function GET(request: Request) {
  const gate = await requirePayrollActor();
  if (!gate.ok) return gate.response;
  try {
    const { searchParams } = new URL(request.url);
    if (searchParams.get("eligible") === "1") {
      const users = await listEligibleUsers(gate.actor);
      return NextResponse.json({ items: users });
    }
    const filters = Object.fromEntries(searchParams.entries());
    const result = await listEmployees(gate.actor, filters);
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
    const employee = await createEmployee(gate.actor, body);
    return NextResponse.json({ employee }, { status: 201 });
  } catch (error) {
    return payrollErrorResponse(error);
  }
}
