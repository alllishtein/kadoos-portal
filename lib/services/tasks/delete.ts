import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask } from "./queries";

/**
 * Hard-deletes an owned task (personal to-do list — no soft-delete in M1;
 * matches plan preference for hard delete).
 */
export async function deleteTask(
  actor: Actor,
  taskId: string,
): Promise<{ id: string }> {
  await assertTasksAccess(actor);
  await getMyTask(actor, taskId);

  const result = await prisma.task.deleteMany({
    where: { id: taskId, userId: actor.id },
  });

  if (result.count === 0) {
    throw new TasksServiceError("Task not found", "NOT_FOUND");
  }

  return { id: taskId };
}
