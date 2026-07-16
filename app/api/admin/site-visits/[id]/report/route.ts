import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { upsertSiteVisitReport } from "@/lib/services/operations/site-visits/reports";
import { getSiteVisit } from "@/lib/services/operations/site-visits/visits";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const siteVisit = await getSiteVisit(authResult.actor, id);
    return NextResponse.json({ report: siteVisit.report });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function PUT(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const siteVisit = await upsertSiteVisitReport(authResult.actor, id, body);
    return NextResponse.json({ siteVisit });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
