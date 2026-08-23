import { NextResponse } from "next/server";

import {
  requireTasksApiActor,
  tasksErrorResponse,
} from "@/lib/api/tasks";
import { createTask } from "@/lib/services/tasks/create";
import { listMyTasks } from "@/lib/services/tasks/queries";
import {
  createTaskSchema,
  listTasksQuerySchema,
  parseOptionalDate,
} from "@/lib/validations/tasks";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { searchParams } = new URL(request.url);
    const parsed = listTasksQuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      priority: searchParams.get("priority") ?? undefined,
      dueBefore: searchParams.get("dueBefore") ?? undefined,
      dueAfter: searchParams.get("dueAfter") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const result = await listMyTasks(authResult.actor, {
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
      status: parsed.data.status,
      priority: parsed.data.priority,
      dueBefore: parsed.data.dueBefore
        ? new Date(parsed.data.dueBefore)
        : undefined,
      dueAfter: parsed.data.dueAfter
        ? new Date(parsed.data.dueAfter)
        : undefined,
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return tasksErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const body: unknown = await request.json();
    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    // userId is never taken from the body — createTask sets actor.id server-side.
    const task = await createTask(authResult.actor, {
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
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    return tasksErrorResponse(error);
  }
}
