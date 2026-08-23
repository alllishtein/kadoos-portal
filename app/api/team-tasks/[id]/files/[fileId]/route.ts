import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { privateFileDownloadResponse } from "@/lib/providers/storage/download";
import {
  deleteTeamTaskFile,
  getDownloadableTeamTaskFile,
} from "@/lib/services/team-tasks/files";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; fileId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, fileId } = await context.params;
    const file = await getDownloadableTeamTaskFile(authResult.actor, id, fileId);
    return privateFileDownloadResponse(file);
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, fileId } = await context.params;
    const task = await deleteTeamTaskFile(authResult.actor, id, fileId);
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
