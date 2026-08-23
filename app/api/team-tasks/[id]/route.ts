import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { deleteTeamTask } from "@/lib/services/team-tasks/delete";
import { getTeamTask } from "@/lib/services/team-tasks/queries";
import { updateTeamTask } from "@/lib/services/team-tasks/update";
import {
  parseOptionalDate,
  updateTeamTaskSchema,
} from "@/lib/validations/team-tasks";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const task = await getTeamTask(authResult.actor, id);
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateTeamTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const task = await updateTeamTask(authResult.actor, id, {
      title: parsed.data.title,
      description: parsed.data.description,
      assigneeId: parsed.data.assigneeId,
      dueAt: parseOptionalDate(parsed.data.dueAt),
      reminderAt: parseOptionalDate(parsed.data.reminderAt),
      priority: parsed.data.priority,
      recurrence: parsed.data.recurrence,
      checklistItems: parsed.data.checklistItems,
    });

    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const result = await deleteTeamTask(authResult.actor, id);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
