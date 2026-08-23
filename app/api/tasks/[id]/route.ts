import { NextResponse } from "next/server";

import {
  requireTasksApiActor,
  tasksErrorResponse,
} from "@/lib/api/tasks";
import { deleteTask } from "@/lib/services/tasks/delete";
import { getMyTask } from "@/lib/services/tasks/queries";
import { updateTask } from "@/lib/services/tasks/update";
import {
  parseOptionalDate,
  updateTaskSchema,
} from "@/lib/validations/tasks";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const task = await getMyTask(authResult.actor, id);
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return tasksErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const task = await updateTask(authResult.actor, id, {
      title: parsed.data.title,
      description: parsed.data.description,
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
    return tasksErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const result = await deleteTask(authResult.actor, id);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return tasksErrorResponse(error);
  }
}
