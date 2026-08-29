import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { removeProjectFile } from "@/lib/services/crm-admin/projects/files";

type Ctx = { params: Promise<{ id: string; fileId: string }> };

export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, fileId } = await ctx.params;
    const project = await removeProjectFile(gate.actor, id, fileId);
    return NextResponse.json({ project });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
