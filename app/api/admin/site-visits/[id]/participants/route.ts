import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import {
  addSiteVisitParticipant,
  removeSiteVisitParticipant,
} from "@/lib/services/operations/site-visits/participants";
import { getSiteVisit } from "@/lib/services/operations/site-visits/visits";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const siteVisit = await getSiteVisit(authResult.actor, id);
    return NextResponse.json({ participants: siteVisit.participants });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const siteVisit = await addSiteVisitParticipant(authResult.actor, id, body);
    return NextResponse.json({ siteVisit }, { status: 201 });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function DELETE(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات نامعتبر است." },
        { status: 400 },
      );
    }
    const siteVisit = await removeSiteVisitParticipant(
      authResult.actor,
      id,
      userId,
    );
    return NextResponse.json({ siteVisit });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
