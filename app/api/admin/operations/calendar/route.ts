import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { getOperationsCalendar } from "@/lib/services/operations/calendar/queries";

export async function GET(request: Request) {
  const gate = await requireOperationsActor();
  if (!gate.ok) return gate.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    return NextResponse.json(await getOperationsCalendar(gate.actor, filters));
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
