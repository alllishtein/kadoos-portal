import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow } from "./queries";

/** Marks an owned PENDING task as CANCELLED. */
export async function cancelTask(
  actor: Actor,
  taskId: string,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  const existing = await getMyTask(actor, taskId);

  if (existing.status !== "PENDING") {
    throw new TasksServiceError(
      "Only PENDING tasks can be cancelled",
      "CONFLICT",
    );
  }

  const result = await prisma.task.updateMany({
    where: { id: taskId, userId: actor.id, status: "PENDING" },
    data: {
      status: "CANCELLED",
      completedAt: null,
    },
  });

  if (result.count === 0) {
    throw new TasksServiceError("Task not found", "NOT_FOUND");
  }

  return getMyTask(actor, taskId);
}
