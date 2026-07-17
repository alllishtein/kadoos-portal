import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { getProject } from "@/lib/services/crm-admin/projects/queries";
import { updateProject } from "@/lib/services/crm-admin/projects/update";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const project = await getProject(gate.actor, id);
    return NextResponse.json({ project });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const body: unknown = await request.json();
    const project = await updateProject(gate.actor, id, body);
    return NextResponse.json({ project });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
