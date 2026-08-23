import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { replaceTaskChecklist } from "./checklist";
import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow, type UpdateTaskData } from "./queries";

/**
 * Updates an owned task. Ownership re-checked via getMyTask + userId on write
 * (NOT_FOUND if not owner — no existence leak).
 */
export async function updateTask(
  actor: Actor,
  taskId: string,
  input: UpdateTaskData,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  await getMyTask(actor, taskId);

  const data: Prisma.TaskUpdateManyMutationInput = {};

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) {
      throw new TasksServiceError("Title is required", "VALIDATION");
    }
    data.title = title;
  }
  if (input.description !== undefined) {
    data.description = input.description;
  }
  if (input.dueAt !== undefined) {
    data.dueAt = input.dueAt;
  }
  if (input.reminderAt !== undefined) {
    data.reminderAt = input.reminderAt;
    // Reset send dedupe when reminder schedule changes (M2 will emit again).
    data.reminderSentAt = null;
  }
  if (input.priority !== undefined) {
    data.priority = input.priority;
  }
  if (input.recurrence !== undefined) {
    data.recurrence = input.recurrence;
  }
  if (input.status !== undefined) {
    data.status = input.status;
    if (input.status === "DONE") {
      data.completedAt = new Date();
    }
    if (input.status === "PENDING" || input.status === "CANCELLED") {
      data.completedAt = null;
    }
  }

  const hasChecklist = input.checklistItems !== undefined;

  if (Object.keys(data).length === 0 && !hasChecklist) {
    throw new TasksServiceError("No fields to update", "VALIDATION");
  }

  if (Object.keys(data).length > 0) {
    const result = await prisma.task.updateMany({
      where: { id: taskId, userId: actor.id },
      data,
    });

    if (result.count === 0) {
      throw new TasksServiceError("Task not found", "NOT_FOUND");
    }
  }

  if (hasChecklist) {
    return replaceTaskChecklist(actor, taskId, input.checklistItems ?? []);
  }

  return getMyTask(actor, taskId);
}
