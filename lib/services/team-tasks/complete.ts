import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  isSpawningRecurrence,
  nextOccurrenceDates,
} from "@/lib/services/tasks/recurrence";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskStatusChanged } from "./notify";
import { assertCanWork } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function completeTeamTask(
  actor: Actor,
  taskId: string,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanWork(actor, existing);

  if (existing.status !== "PENDING") {
    throw new TeamTasksServiceError(
      "Only PENDING tasks can be completed",
      "CONFLICT",
    );
  }

  const completedAt = new Date();

  await prisma.$transaction(async (tx) => {
    const result = await tx.teamTask.updateMany({
      where: { id: taskId, status: "PENDING" },
      data: { status: "DONE", completedAt },
    });
    if (result.count === 0) {
      throw new TeamTasksServiceError("Task not found", "NOT_FOUND");
    }

    if (!isSpawningRecurrence(existing.recurrence)) return;

    const next = nextOccurrenceDates(
      { dueAt: existing.dueAt, reminderAt: existing.reminderAt },
      existing.recurrence,
    );

    const child = await tx.teamTask.create({
      data: {
        title: existing.title,
        description: existing.description,
        priority: existing.priority,
        recurrence: existing.recurrence,
        parentTaskId: existing.id,
        createdById: existing.createdById,
        assigneeId: existing.assigneeId,
        departmentId: existing.departmentId,
        dueAt: next.dueAt,
        reminderAt: next.reminderAt,
        reminderSentAt: null,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (existing.checklistItems.length > 0) {
      await tx.teamTaskChecklistItem.createMany({
        data: existing.checklistItems.map((item, index) => ({
          taskId: child.id,
          title: item.title,
          isDone: false,
          sortOrder: item.sortOrder ?? index,
        })),
      });
    }
  });

  await notifyTeamTaskStatusChanged({
    taskId,
    title: existing.title,
    status: "DONE",
    createdById: existing.createdById,
    actorId: actor.id,
  });

  return getTeamTask(actor, taskId);
}
