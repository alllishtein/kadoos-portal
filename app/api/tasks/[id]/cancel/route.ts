import { NextResponse } from "next/server";

import {
  requireTasksApiActor,
  tasksErrorResponse,
} from "@/lib/api/tasks";
import { cancelTask } from "@/lib/services/tasks/cancel";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  const authResult = await requireTasksApiActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const task = await cancelTask(authResult.actor, id);
    return NextResponse.json(
      { task },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return tasksErrorResponse(error);
  }
}
