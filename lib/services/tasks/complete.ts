import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow } from "./queries";
import { isSpawningRecurrence, nextOccurrenceDates } from "./recurrence";

/**
 * Marks an owned PENDING task as DONE.
 * Spawning recurrences create the next PENDING occurrence in the same TX.
 * cancelTask does not spawn — only this path does.
 */
export async function completeTask(
  actor: Actor,
  taskId: string,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  const existing = await getMyTask(actor, taskId);

  if (existing.status !== "PENDING") {
    throw new TasksServiceError(
      "Only PENDING tasks can be completed",
      "CONFLICT",
    );
  }

  const completedAt = new Date();

  await prisma.$transaction(async (tx) => {
    const result = await tx.task.updateMany({
      where: { id: taskId, userId: actor.id, status: "PENDING" },
      data: {
        status: "DONE",
        completedAt,
      },
    });

    if (result.count === 0) {
      throw new TasksServiceError("Task not found", "NOT_FOUND");
    }

    if (!isSpawningRecurrence(existing.recurrence)) {
      return;
    }

    const next = nextOccurrenceDates(
      {
        dueAt: existing.dueAt,
        reminderAt: existing.reminderAt,
      },
      existing.recurrence,
    );

    const child = await tx.task.create({
      data: {
        userId: existing.userId,
        title: existing.title,
        description: existing.description,
        priority: existing.priority,
        recurrence: existing.recurrence,
        parentTaskId: existing.id,
        dueAt: next.dueAt,
        reminderAt: next.reminderAt,
        reminderSentAt: null,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (existing.checklistItems.length > 0) {
      await tx.taskChecklistItem.createMany({
        data: existing.checklistItems.map((item, index) => ({
          taskId: child.id,
          title: item.title,
          isDone: false,
          sortOrder: item.sortOrder ?? index,
        })),
      });
    }
  });

  return getMyTask(actor, taskId);
}
