import type { Prisma, TaskPriority, TaskRecurrence, TaskStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";

export const checklistItemSelect = {
  id: true,
  title: true,
  isDone: true,
  sortOrder: true,
} satisfies Prisma.TaskChecklistItemSelect;

export type ChecklistItemRow = Prisma.TaskChecklistItemGetPayload<{
  select: typeof checklistItemSelect;
}>;

const taskSelect = {
  id: true,
  userId: true,
  title: true,
  description: true,
  dueAt: true,
  reminderAt: true,
  reminderSentAt: true,
  priority: true,
  status: true,
  recurrence: true,
  completedAt: true,
  parentTaskId: true,
  createdAt: true,
  updatedAt: true,
  checklistItems: {
    orderBy: { sortOrder: "asc" as const },
    select: checklistItemSelect,
  },
} satisfies Prisma.TaskSelect;

export type TaskRow = Prisma.TaskGetPayload<{ select: typeof taskSelect }>;

export type ListMyTasksFilters = {
  status?: TaskStatus;
  dueBefore?: Date;
  dueAfter?: Date;
  priority?: TaskPriority;
  page?: number;
  pageSize?: number;
};

/**
 * Owner-scoped list. Always filters `userId: actor.id` — no role bypass.
 */
export async function listMyTasks(
  actor: Actor,
  filters: ListMyTasksFilters = {},
): Promise<{ items: TaskRow[]; total: number; page: number; pageSize: number }> {
  await assertTasksAccess(actor);

  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 20;
  const skip = (page - 1) * pageSize;

  const dueFilter: Prisma.DateTimeNullableFilter | undefined =
    filters.dueBefore || filters.dueAfter
      ? {
          ...(filters.dueAfter ? { gte: filters.dueAfter } : {}),
          ...(filters.dueBefore ? { lte: filters.dueBefore } : {}),
        }
      : undefined;

  const where: Prisma.TaskWhereInput = {
    userId: actor.id,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(dueFilter ? { dueAt: dueFilter } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
      skip,
      take: pageSize,
      select: taskSelect,
    }),
    prisma.task.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

/**
 * Owner-scoped get. Throws NOT_FOUND if missing OR owned by another user
 * (no existence leak across users — including SUPER_ADMIN).
 */
export async function getMyTask(actor: Actor, taskId: string): Promise<TaskRow> {
  await assertTasksAccess(actor);

  const task = await prisma.task.findFirst({
    where: { id: taskId, userId: actor.id },
    select: taskSelect,
  });

  if (!task) {
    throw new TasksServiceError("Task not found", "NOT_FOUND");
  }

  return task;
}

function endOfLocalDay(d = new Date()): Date {
  const value = new Date(d);
  value.setHours(23, 59, 59, 999);
  return value;
}

/**
 * PENDING tasks with dueAt at or before end of today (overdue + due today).
 * Excludes undated tasks. Owner-scoped via listMyTasks.
 */
export async function listDueTodayOrOverdue(
  actor: Actor,
  limit = 5,
  now = new Date(),
): Promise<{ items: TaskRow[]; total: number }> {
  const result = await listMyTasks(actor, {
    status: "PENDING",
    dueBefore: endOfLocalDay(now),
    page: 1,
    pageSize: limit,
  });
  return { items: result.items, total: result.total };
}

function startOfLocalDay(d = new Date()): Date {
  const value = new Date(d);
  value.setHours(0, 0, 0, 0);
  return value;
}

export type MyDaySnapshot = {
  overdueCount: number;
  todayPendingCount: number;
  completedTodayCount: number;
  items: TaskRow[];
  totalDue: number;
};

/**
 * Owner-scoped My Day counts + the same due-today/overdue list as the widget.
 */
export async function getMyDaySnapshot(
  actor: Actor,
  limit = 5,
  now = new Date(),
): Promise<MyDaySnapshot> {
  await assertTasksAccess(actor);
  const start = startOfLocalDay(now);
  const end = endOfLocalDay(now);

  const [overdueCount, todayPendingCount, completedTodayCount, dueList] =
    await Promise.all([
      prisma.task.count({
        where: {
          userId: actor.id,
          status: "PENDING",
          dueAt: { lt: start },
        },
      }),
      prisma.task.count({
        where: {
          userId: actor.id,
          status: "PENDING",
          dueAt: { gte: start, lte: end },
        },
      }),
      prisma.task.count({
        where: {
          userId: actor.id,
          status: "DONE",
          completedAt: { gte: start, lte: end },
        },
      }),
      listDueTodayOrOverdue(actor, limit, now),
    ]);

  return {
    overdueCount,
    todayPendingCount,
    completedTodayCount,
    items: dueList.items,
    totalDue: dueList.total,
  };
}

export type ChecklistItemInput = {
  title: string;
  isDone?: boolean;
};

export type CreateTaskData = {
  title: string;
  description?: string | null;
  dueAt?: Date | null;
  reminderAt?: Date | null;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
  checklistItems?: ChecklistItemInput[];
};

export type UpdateTaskData = {
  title?: string;
  description?: string | null;
  dueAt?: Date | null;
  reminderAt?: Date | null;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
  status?: TaskStatus;
  checklistItems?: ChecklistItemInput[];
};

export const MAX_CHECKLIST_ITEMS = 20;
