import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { removeDepartmentOperator } from "@/lib/services/crm-admin/operators/unassign";

type Ctx = {
  params: Promise<{ id: string; userId: string }>;
};

export async function DELETE(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id, userId } = await ctx.params;
    const operator = await removeDepartmentOperator(
      gate.actor,
      id,
      userId,
    );
    return NextResponse.json({ operator });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
