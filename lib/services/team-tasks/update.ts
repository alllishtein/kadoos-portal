import type { TaskPriority, TaskRecurrence } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskAssigned } from "./notify";
import {
  assertCanManage,
  canAssignTo,
  listManagedDepartmentIds,
  listUserDepartmentIds,
  pickTeamTaskDepartmentId,
} from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export type UpdateTeamTaskData = {
  title?: string;
  description?: string | null;
  assigneeId?: string;
  dueAt?: Date | null;
  reminderAt?: Date | null;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
  checklistItems?: Array<{ title: string; isDone?: boolean }>;
};

export async function updateTeamTask(
  actor: Actor,
  taskId: string,
  data: UpdateTeamTaskData,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanManage(actor, existing);

  if (existing.status === "CANCELLED") {
    throw new TeamTasksServiceError("Cancelled task cannot be edited", "CONFLICT");
  }

  if (data.assigneeId && data.assigneeId !== existing.assigneeId) {
    if (existing.status !== "PENDING") {
      throw new TeamTasksServiceError("Only PENDING tasks can be reassigned", "CONFLICT");
    }
    if (!(await canAssignTo(actor, data.assigneeId))) {
      throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
    }
  }

  const nextAssigneeId = data.assigneeId ?? existing.assigneeId;
  let departmentId = existing.departmentId;
  if (data.assigneeId && data.assigneeId !== existing.assigneeId) {
    const [managed, assigneeDepts] = await Promise.all([
      listManagedDepartmentIds(actor.id),
      listUserDepartmentIds(data.assigneeId),
    ]);
    departmentId = pickTeamTaskDepartmentId(assigneeDepts, managed);
  }

  await prisma.$transaction(async (tx) => {
    await tx.teamTask.update({
      where: { id: taskId },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.dueAt !== undefined ? { dueAt: data.dueAt } : {}),
        ...(data.reminderAt !== undefined
          ? { reminderAt: data.reminderAt, reminderSentAt: null }
          : {}),
        ...(data.priority !== undefined ? { priority: data.priority } : {}),
        ...(data.recurrence !== undefined ? { recurrence: data.recurrence } : {}),
        ...(data.assigneeId !== undefined
          ? { assigneeId: data.assigneeId, departmentId }
          : {}),
      },
    });

    if (data.checklistItems) {
      await tx.teamTaskChecklistItem.deleteMany({ where: { taskId } });
      if (data.checklistItems.length > 0) {
        await tx.teamTaskChecklistItem.createMany({
          data: data.checklistItems.map((item, index) => ({
            taskId,
            title: item.title,
            isDone: item.isDone ?? false,
            sortOrder: index,
          })),
        });
      }
    }
  });

  if (data.assigneeId && data.assigneeId !== existing.assigneeId) {
    const assignee = await prisma.user.findUnique({
      where: { id: nextAssigneeId },
      select: { name: true },
    });
    await notifyTeamTaskAssigned({
      taskId,
      title: data.title ?? existing.title,
      assigneeId: nextAssigneeId,
      assigneeName: assignee?.name ?? "همکار",
      actorId: actor.id,
    });
  }

  return getTeamTask(actor, taskId);
}
