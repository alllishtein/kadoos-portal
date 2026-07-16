import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import {
  getMission,
  updateMission,
} from "@/lib/services/operations/missions/missions";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const mission = await getMission(authResult.actor, id);
    return NextResponse.json({ mission });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const mission = await updateMission(authResult.actor, id, body);
    return NextResponse.json({ mission });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
