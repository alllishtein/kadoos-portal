import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { toggleTeamTaskChecklistItem } from "@/lib/services/team-tasks/checklist";
import { toggleTeamChecklistItemSchema } from "@/lib/validations/team-tasks";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, itemId } = await context.params;
    const body: unknown = await request.json();
    const parsed = toggleTeamChecklistItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }
    const task = await toggleTeamTaskChecklistItem(
      authResult.actor,
      id,
      itemId,
      parsed.data.isDone,
    );
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
