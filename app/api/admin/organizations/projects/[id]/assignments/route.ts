import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { assignProjectMember } from "@/lib/services/crm-admin/assignments/assign";
import { listAssignmentsByProject } from "@/lib/services/crm-admin/assignments/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const result = await listAssignmentsByProject(gate.actor, id);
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
    const assignment = await assignProjectMember(gate.actor, id, body);
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
