import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { unassignProjectMember } from "@/lib/services/crm-admin/assignments/unassign";

type Ctx = {
  params: Promise<{ id: string; assignmentId: string }>;
};

export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, assignmentId } = await ctx.params;
    const assignment = await unassignProjectMember(
      gate.actor,
      id,
      assignmentId,
    );
    return NextResponse.json({ assignment });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
