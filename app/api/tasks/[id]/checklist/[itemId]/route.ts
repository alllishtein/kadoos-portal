import { NextResponse } from "next/server";

import {
  requireTasksApiActor,
  tasksErrorResponse,
} from "@/lib/api/tasks";
import { toggleTaskChecklistItem } from "@/lib/services/tasks/checklist";
import { toggleChecklistItemSchema } from "@/lib/validations/tasks";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id, itemId } = await context.params;
    const body: unknown = await request.json();
    const parsed = toggleChecklistItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }

    const task = await toggleTaskChecklistItem(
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
    return tasksErrorResponse(error);
  }
}
