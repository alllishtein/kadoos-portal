import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { deleteCompany } from "@/lib/services/crm-admin/companies/delete";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const result = await deleteCompany(gate.actor, id);
    return NextResponse.json({ deleted: true, ...result });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
