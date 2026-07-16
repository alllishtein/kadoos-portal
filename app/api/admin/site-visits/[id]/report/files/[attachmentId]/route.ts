import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { removeSiteVisitFile } from "@/lib/services/operations/site-visits/files";

type Ctx = { params: Promise<{ id: string; attachmentId: string }> };

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, attachmentId } = await context.params;
    const siteVisit = await removeSiteVisitFile(
      authResult.actor,
      id,
      attachmentId,
    );
    return NextResponse.json({ siteVisit });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
