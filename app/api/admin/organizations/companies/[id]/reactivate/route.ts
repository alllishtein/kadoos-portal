import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { reactivateCompany } from "@/lib/services/crm-admin/companies/reactivate";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const company = await reactivateCompany(gate.actor, id);
    return NextResponse.json({ company });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
