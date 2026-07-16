import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { updateMissionComment } from "@/lib/services/operations/missions/comments";

type Ctx = { params: Promise<{ id: string; commentId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, commentId } = await context.params;
    const body: unknown = await request.json();
    const mission = await updateMissionComment(
      authResult.actor,
      id,
      commentId,
      body,
    );
    return NextResponse.json({ mission });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
