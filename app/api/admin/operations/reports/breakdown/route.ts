import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getOperationsBreakdown } from "@/lib/services/operations/reports/breakdown";

export async function GET(request: Request) {
  const gate = await requireOperationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await getOperationsBreakdown(gate.actor, filters));
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
