import { NextResponse } from "next/server";

import {
  requireTasksApiActor,
  tasksErrorResponse,
} from "@/lib/api/tasks";
import { snoozeTask } from "@/lib/services/tasks/snooze";
import {
  parseOptionalDate,
  snoozeTaskSchema,
} from "@/lib/validations/tasks";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = snoozeTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const task = await snoozeTask(authResult.actor, id, {
      preset: parsed.data.preset,
      reminderAt: parseOptionalDate(parsed.data.reminderAt) ?? undefined,
    });
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return tasksErrorResponse(error);
  }
}
