import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { createMission } from "@/lib/services/operations/missions/missions";
import { listMissions } from "@/lib/services/operations/missions/queries";

export async function GET(request: Request) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const filters = Object.fromEntries(searchParams.entries());
    const result = await listMissions(authResult.actor, filters);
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
    const mission = await createMission(authResult.actor, body);
    return NextResponse.json({ mission }, { status: 201 });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
