import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getOperationsSummary } from "@/lib/services/operations/reports/summary";

export async function GET(request: Request) {
  const gate = await requireOperationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await getOperationsSummary(gate.actor, filters));
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
