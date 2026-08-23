import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow } from "./queries";

/** Undo is only for a just-completed task, not a general uncomplete. */
export const REOPEN_UNDO_WINDOW_MS = 2 * 60 * 1000;

/**
 * Undo a complete: PENDING again, drop the just-spawned next occurrence.
 * Owner-scoped. CANCELLED stays cancelled. Only within REOPEN_UNDO_WINDOW_MS.
 */
export async function reopenTask(
  actor: Actor,
  taskId: string,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  const existing = await getMyTask(actor, taskId);

  if (existing.status !== "DONE") {
    throw new TasksServiceError(
      "Only DONE tasks can be reopened",
      "CONFLICT",
    );
  }

  const completedAt = existing.completedAt;
  if (
    !completedAt ||
    Date.now() - completedAt.getTime() > REOPEN_UNDO_WINDOW_MS
  ) {
    throw new TasksServiceError(
      "Complete undo window has expired",
      "CONFLICT",
    );
  }

  await prisma.$transaction(async (tx) => {
    const result = await tx.task.updateMany({
      where: { id: taskId, userId: actor.id, status: "DONE" },
      data: {
        status: "PENDING",
        completedAt: null,
      },
    });
    if (result.count === 0) {
      throw new TasksServiceError("Task not found", "NOT_FOUND");
    }

    await tx.task.deleteMany({
      where: {
        parentTaskId: taskId,
        userId: actor.id,
        status: "PENDING",
        createdAt: {
          gte: new Date(completedAt.getTime() - 1000),
        },
      },
    });
  });

  return getMyTask(actor, taskId);
}
