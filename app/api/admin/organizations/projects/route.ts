import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { createProject } from "@/lib/services/crm-admin/projects/create";
import { listProjects } from "@/lib/services/crm-admin/projects/queries";

export async function GET(request: Request) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await listProjects(gate.actor, filters));
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const body: unknown = await request.json();
    const project = await createProject(gate.actor, body);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
