import { NextResponse } from "next/server";

import {
  dashboardErrorResponse,
  requireDashboardActor,
} from "@/lib/api/dashboard";
import { getDashboardSummary } from "@/lib/services/dashboard/overview";

/**
 * Role-aware dashboard JSON for mobile / future SPA widgets.
 * Reuses the composition layer — no duplicated queries.
 */
export async function GET() {
  const gate = await requireDashboardActor();
  if (!gate.ok) return gate.response;

  try {
    const summary = await getDashboardSummary(gate.actor);
    return NextResponse.json({ summary });
  } catch (error) {
    return dashboardErrorResponse(error);
  }
}
