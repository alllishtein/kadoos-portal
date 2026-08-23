import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { reopenTeamTask } from "@/lib/services/team-tasks/reopen";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const task = await reopenTeamTask(authResult.actor, id);
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
