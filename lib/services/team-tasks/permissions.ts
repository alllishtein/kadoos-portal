import { hasPermission } from "@/lib/auth/permissions/resolve";
import { isExternalPortalRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";

export async function assertTeamTasksRead(actor: Actor): Promise<void> {
  if (isExternalPortalRole(actor.role)) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }
  if (!(await hasPermission(actor, "tasks.team.read"))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function hasCompanyWideAssign(actor: Actor): Promise<boolean> {
  if (isExternalPortalRole(actor.role)) return false;
  return hasPermission(actor, "tasks.team.assign");
}

export async function listManagedDepartmentIds(
  actorId: string,
): Promise<string[]> {
  const rows = await prisma.department.findMany({
    where: { managerId: actorId, isActive: true },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

export async function listUserDepartmentIds(
  userId: string,
): Promise<string[]> {
  const [managed, operators, profile] = await Promise.all([
    prisma.department.findMany({
      where: { managerId: userId, isActive: true },
      select: { id: true },
    }),
    prisma.departmentOperator.findMany({
      where: { userId, department: { isActive: true } },
      select: { departmentId: true },
    }),
    prisma.employeeProfile.findUnique({
      where: { userId },
      select: { departmentId: true },
    }),
  ]);

  const ids = new Set<string>();
  for (const row of managed) ids.add(row.id);
  for (const row of operators) ids.add(row.departmentId);
  if (profile?.departmentId) ids.add(profile.departmentId);
  return [...ids];
}

export function pickTeamTaskDepartmentId(
  assigneeDeptIds: string[],
  managedDeptIds: string[],
): string | null {
  const overlap = assigneeDeptIds.filter((id) => managedDeptIds.includes(id));
  if (overlap.length > 0) return [...overlap].sort()[0] ?? null;
  if (assigneeDeptIds.length === 1) return assigneeDeptIds[0] ?? null;
  if (assigneeDeptIds.length > 1) return [...assigneeDeptIds].sort()[0] ?? null;
  return null;
}

export async function isAssignableStaffUser(
  userId: string,
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!user?.isActive) return false;
  return !isExternalPortalRole(user.role);
}

export async function canAssignTo(
  actor: Actor,
  assigneeId: string,
): Promise<boolean> {
  if (!(await isAssignableStaffUser(assigneeId))) return false;
  if (await hasCompanyWideAssign(actor)) return true;
  const [managed, assigneeDepts] = await Promise.all([
    listManagedDepartmentIds(actor.id),
    listUserDepartmentIds(assigneeId),
  ]);
  if (managed.length === 0) return false;
  return assigneeDepts.some((id) => managed.includes(id));
}

export async function canManageTeamTask(
  actor: Actor,
  task: { createdById: string; assigneeId: string; departmentId: string | null },
): Promise<boolean> {
  if (await hasCompanyWideAssign(actor)) return true;
  if (task.createdById === actor.id) return true;
  const managed = await listManagedDepartmentIds(actor.id);
  if (managed.length === 0) return false;
  if (task.departmentId && managed.includes(task.departmentId)) return true;
  const assigneeDepts = await listUserDepartmentIds(task.assigneeId);
  return assigneeDepts.some((id) => managed.includes(id));
}

export function canWorkTeamTask(
  actor: Actor,
  task: { assigneeId: string },
): boolean {
  return task.assigneeId === actor.id;
}

export async function canCommentOrAttach(
  actor: Actor,
  task: { createdById: string; assigneeId: string; departmentId: string | null },
): Promise<boolean> {
  if (canWorkTeamTask(actor, task)) return true;
  return canManageTeamTask(actor, task);
}

export async function assertCanAssignTo(
  actor: Actor,
  assigneeId: string,
): Promise<void> {
  await assertTeamTasksRead(actor);
  if (!(await canAssignTo(actor, assigneeId))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertCanManage(
  actor: Actor,
  task: { createdById: string; assigneeId: string; departmentId: string | null },
): Promise<void> {
  await assertTeamTasksRead(actor);
  if (!(await canManageTeamTask(actor, task))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertCanWork(
  actor: Actor,
  task: { assigneeId: string },
): Promise<void> {
  await assertTeamTasksRead(actor);
  if (!canWorkTeamTask(actor, task)) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }
}
