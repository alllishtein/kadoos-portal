import type { TaskPriority, TaskRecurrence } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskAssigned } from "./notify";
import {
  assertCanAssignTo,
  listManagedDepartmentIds,
  listUserDepartmentIds,
  pickTeamTaskDepartmentId,
} from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export type CreateTeamTaskData = {
  title: string;
  description?: string | null;
  assigneeId: string;
  dueAt?: Date | null;
  reminderAt?: Date | null;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
  checklistItems?: Array<{ title: string; isDone?: boolean }>;
};

export async function createTeamTask(
  actor: Actor,
  data: CreateTeamTaskData,
): Promise<TeamTaskRow> {
  await assertCanAssignTo(actor, data.assigneeId);

  const [managed, assigneeDepts] = await Promise.all([
    listManagedDepartmentIds(actor.id),
    listUserDepartmentIds(data.assigneeId),
  ]);
  const departmentId = pickTeamTaskDepartmentId(assigneeDepts, managed);

  const created = await prisma.teamTask.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      assigneeId: data.assigneeId,
      createdById: actor.id,
      departmentId,
      dueAt: data.dueAt ?? null,
      reminderAt: data.reminderAt ?? null,
      priority: data.priority ?? "NORMAL",
      recurrence: data.recurrence ?? "NONE",
      checklistItems: data.checklistItems?.length
        ? {
            create: data.checklistItems.map((item, index) => ({
              title: item.title,
              isDone: item.isDone ?? false,
              sortOrder: index,
            })),
          }
        : undefined,
    },
    select: { id: true, assigneeId: true, title: true },
  });

  const assignee = await prisma.user.findUnique({
    where: { id: created.assigneeId },
    select: { name: true },
  });
  if (!assignee) {
    throw new TeamTasksServiceError("Assignee not found", "NOT_FOUND");
  }

  await notifyTeamTaskAssigned({
    taskId: created.id,
    title: created.title,
    assigneeId: created.assigneeId,
    assigneeName: assignee.name ?? "همکار",
    actorId: actor.id,
  });

  return getTeamTask(actor, created.id);
}
