import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { assignDepartmentOperator } from "@/lib/services/crm-admin/operators/assign";
import { listDepartmentOperators } from "@/lib/services/crm-admin/operators/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const result = await listDepartmentOperators(gate.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}

export async function POST(request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const operator = await assignDepartmentOperator(gate.actor, id, body);
    return NextResponse.json({ operator }, { status: 201 });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
