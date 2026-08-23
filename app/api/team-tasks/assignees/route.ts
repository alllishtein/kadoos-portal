import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { listEligibleTeamTaskAssignees } from "@/lib/services/team-tasks/assignees";

export const dynamic = "force-dynamic";

export async function GET() {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const items = await listEligibleTeamTaskAssignees(authResult.actor);
    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
