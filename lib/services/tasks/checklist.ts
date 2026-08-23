import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import {
  getMyTask,
  MAX_CHECKLIST_ITEMS,
  type ChecklistItemInput,
  type TaskRow,
} from "./queries";

export function normalizeChecklistItems(
  items: ChecklistItemInput[] | undefined,
): Array<{ title: string; isDone: boolean; sortOrder: number }> {
  if (!items) return [];
  const cleaned = items
    .map((item, index) => ({
      title: item.title.trim(),
      isDone: Boolean(item.isDone),
      sortOrder: index,
    }))
    .filter((item) => item.title.length > 0);

  if (cleaned.length > MAX_CHECKLIST_ITEMS) {
    throw new TasksServiceError(
      `Checklist is limited to ${MAX_CHECKLIST_ITEMS} items`,
      "VALIDATION",
    );
  }

  return cleaned;
}

export async function replaceTaskChecklist(
  actor: Actor,
  taskId: string,
  items: ChecklistItemInput[],
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  await getMyTask(actor, taskId);
  const cleaned = normalizeChecklistItems(items);

  await prisma.$transaction(async (tx) => {
    const owned = await tx.task.findFirst({
      where: { id: taskId, userId: actor.id },
      select: { id: true },
    });
    if (!owned) {
      throw new TasksServiceError("Task not found", "NOT_FOUND");
    }
    await tx.taskChecklistItem.deleteMany({ where: { taskId } });
    if (cleaned.length > 0) {
      await tx.taskChecklistItem.createMany({
        data: cleaned.map((item) => ({
          taskId,
          title: item.title,
          isDone: item.isDone,
          sortOrder: item.sortOrder,
        })),
      });
    }
  });

  return getMyTask(actor, taskId);
}

export async function toggleTaskChecklistItem(
  actor: Actor,
  taskId: string,
  itemId: string,
  isDone: boolean,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  await getMyTask(actor, taskId);

  const result = await prisma.taskChecklistItem.updateMany({
    where: { id: itemId, task: { id: taskId, userId: actor.id } },
    data: { isDone },
  });

  if (result.count === 0) {
    throw new TasksServiceError("Task not found", "NOT_FOUND");
  }

  return getMyTask(actor, taskId);
}
