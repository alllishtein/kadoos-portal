import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { getCheckCalendar } from "@/lib/services/financial/calendar";

export async function GET(request: Request) {
  const authResult = await requireFinanceActor();
  if (!authResult.ok) return authResult.response;
  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const calendar = await getCheckCalendar(authResult.actor, filters);
    return NextResponse.json({
      calendar: {
        filters: calendar.filters,
        range: {
          from: calendar.range.from.toISOString(),
          to: calendar.range.to.toISOString(),
        },
        events: calendar.events.map((event) => ({
          ...event,
          checkDueDate: event.checkDueDate.toISOString(),
        })),
        overdue: calendar.overdue.map((event) => ({
          ...event,
          checkDueDate: event.checkDueDate.toISOString(),
        })),
      },
    });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
