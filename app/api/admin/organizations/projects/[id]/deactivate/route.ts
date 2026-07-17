import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { deactivateProject } from "@/lib/services/crm-admin/projects/deactivate";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const project = await deactivateProject(gate.actor, id);
    return NextResponse.json({ project });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
