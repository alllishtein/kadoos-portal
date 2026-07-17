import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { getCompany } from "@/lib/services/crm-admin/companies/queries";
import { updateCompany } from "@/lib/services/crm-admin/companies/update";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const company = await getCompany(gate.actor, id);
    return NextResponse.json({ company });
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
    const company = await updateCompany(gate.actor, id, body);
    return NextResponse.json({ company });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
