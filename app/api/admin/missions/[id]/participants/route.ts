import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getMission } from "@/lib/services/operations/missions/missions";
import {
  addMissionParticipant,
  removeMissionParticipant,
} from "@/lib/services/operations/missions/participants";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const mission = await getMission(authResult.actor, id);
    return NextResponse.json({ participants: mission.participants });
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
    const mission = await addMissionParticipant(authResult.actor, id, body);
    return NextResponse.json({ mission }, { status: 201 });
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
    const mission = await removeMissionParticipant(
      authResult.actor,
      id,
      userId,
    );
    return NextResponse.json({ mission });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
