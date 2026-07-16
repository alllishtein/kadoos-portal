import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { listSiteVisits } from "@/lib/services/operations/site-visits/queries";
import { createSiteVisit } from "@/lib/services/operations/site-visits/visits";

export async function GET(request: Request) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const filters = Object.fromEntries(searchParams.entries());
    const result = await listSiteVisits(authResult.actor, filters);
    return NextResponse.json(result);
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const siteVisit = await createSiteVisit(authResult.actor, body);
    return NextResponse.json({ siteVisit }, { status: 201 });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
