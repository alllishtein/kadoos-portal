import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { transitionSiteVisitStatus } from "@/lib/services/operations/site-visits/status";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const siteVisit = await transitionSiteVisitStatus(
      authResult.actor,
      id,
      body,
    );
    return NextResponse.json({ siteVisit });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
