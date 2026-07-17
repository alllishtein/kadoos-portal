import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { createCompany } from "@/lib/services/crm-admin/companies/create";
import { listCompanies } from "@/lib/services/crm-admin/companies/queries";

export async function GET(request: Request) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await listCompanies(gate.actor, filters));
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const body: unknown = await request.json();
    const company = await createCompany(gate.actor, body);
    return NextResponse.json({ company }, { status: 201 });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
