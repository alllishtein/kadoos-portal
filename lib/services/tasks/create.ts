import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { normalizeChecklistItems } from "./checklist";
import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type CreateTaskData, type TaskRow } from "./queries";

/**
 * Creates a task owned by `actor.id`. Any client-supplied userId is ignored
 * (not accepted on the typed input).
 */
export async function createTask(
  actor: Actor,
  input: CreateTaskData,
): Promise<TaskRow> {
  await assertTasksAccess(actor);

  const title = input.title.trim();
  if (!title) {
    throw new TasksServiceError("Title is required", "VALIDATION");
  }

  const checklist = normalizeChecklistItems(input.checklistItems);

  const created = await prisma.$transaction(async (tx) => {
    const task = await tx.task.create({
      data: {
        userId: actor.id,
        title,
        description: input.description ?? null,
        dueAt: input.dueAt ?? null,
        reminderAt: input.reminderAt ?? null,
        priority: input.priority ?? "NORMAL",
        recurrence: input.recurrence ?? "NONE",
        status: "PENDING",
      },
      select: { id: true },
    });

    if (checklist.length > 0) {
      await tx.taskChecklistItem.createMany({
        data: checklist.map((item) => ({
          taskId: task.id,
          title: item.title,
          isDone: item.isDone,
          sortOrder: item.sortOrder,
        })),
      });
    }

    return task.id;
  });

  return getMyTask(actor, created);
}
