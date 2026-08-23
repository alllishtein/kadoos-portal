import type { Prisma, TaskPriority, TaskStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { assertTeamTasksRead } from "./permissions";

const personSelect = {
  id: true,
  name: true,
  role: true,
} satisfies Prisma.UserSelect;

export const teamTaskInclude = {
  createdBy: { select: personSelect },
  assignee: { select: personSelect },
  department: { select: { id: true, nameFa: true } },
  checklistItems: { orderBy: { sortOrder: "asc" as const } },
  comments: {
    orderBy: { createdAt: "asc" as const },
    include: { author: { select: personSelect } },
  },
  files: {
    orderBy: { createdAt: "asc" as const },
    include: { uploadedBy: { select: personSelect } },
  },
} satisfies Prisma.TeamTaskInclude;

export type TeamTaskRow = Prisma.TeamTaskGetPayload<{
  include: typeof teamTaskInclude;
}>;

export type ListTeamTasksFilters = {
  status?: TaskStatus;
  priority?: TaskPriority;
  view?: "all" | "assignedToMe" | "assignedByMe";
  assigneeId?: string;
  page?: number;
  pageSize?: number;
};

export async function getTeamTask(
  actor: Actor,
  taskId: string,
): Promise<TeamTaskRow> {
  await assertTeamTasksRead(actor);
  const row = await prisma.teamTask.findUnique({
    where: { id: taskId },
    include: teamTaskInclude,
  });
  if (!row) throw new TeamTasksServiceError("Task not found", "NOT_FOUND");
  return row;
}

export async function listTeamTasks(
  actor: Actor,
  filters: ListTeamTasksFilters = {},
): Promise<{ items: TeamTaskRow[]; total: number; page: number; pageSize: number }> {
  await assertTeamTasksRead(actor);
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 20;
  const view = filters.view ?? "all";

  const where: Prisma.TeamTaskWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;
  if (filters.assigneeId) where.assigneeId = filters.assigneeId;
  if (view === "assignedToMe") where.assigneeId = actor.id;
  if (view === "assignedByMe") where.createdById = actor.id;

  const [total, items] = await Promise.all([
    prisma.teamTask.count({ where }),
    prisma.teamTask.findMany({
      where,
      include: teamTaskInclude,
      orderBy: [{ status: "asc" }, { dueAt: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { items, total, page, pageSize };
}
