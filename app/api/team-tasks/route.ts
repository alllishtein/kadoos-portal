import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { createTeamTask } from "@/lib/services/team-tasks/create";
import { listTeamTasks } from "@/lib/services/team-tasks/queries";
import {
  createTeamTaskSchema,
  listTeamTasksQuerySchema,
  parseOptionalDate,
} from "@/lib/validations/team-tasks";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { searchParams } = new URL(request.url);
    const parsed = listTeamTasksQuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      priority: searchParams.get("priority") ?? undefined,
      view: searchParams.get("view") ?? undefined,
      assigneeId: searchParams.get("assigneeId") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const result = await listTeamTasks(authResult.actor, parsed.data);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireTeamTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const body: unknown = await request.json();
    const parsed = createTeamTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const task = await createTeamTask(authResult.actor, {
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
      { status: 201, headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
