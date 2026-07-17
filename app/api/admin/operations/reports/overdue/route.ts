import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getOverdueMissions } from "@/lib/services/operations/reports/overdue";

export async function GET(request: Request) {
  const gate = await requireOperationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await getOverdueMissions(gate.actor, filters));
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
