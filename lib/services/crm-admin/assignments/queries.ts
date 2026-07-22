import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  assignmentSelect,
  findEmployeeUserForAssignment,
  findProjectForAssignment,
} from "./repository";

function withAssignmentId<T extends { userId: string }>(row: T) {
  return { ...row, id: row.userId };
}

export async function listAssignmentsByProject(
  actor: Actor,
  projectId: string,
) {
  await assertCrmAdminAccess(actor);
  const project = await findProjectForAssignment(prisma, projectId);
  if (!project) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }

  const items = await prisma.projectAssignment.findMany({
    where: { projectId },
    select: assignmentSelect,
    orderBy: [{ createdAt: "asc" }, { userId: "asc" }],
  });
  return { items: items.map(withAssignmentId), total: items.length };
}

export async function listAssignmentsByEmployee(
  actor: Actor,
  userId: string,
) {
  await assertCrmAdminAccess(actor);
  const employee = await findEmployeeUserForAssignment(prisma, userId);
  if (!employee?.employeeProfile) {
    throw new CrmAdminServiceError("Employee not found", "NOT_FOUND");
  }

  const items = await prisma.projectAssignment.findMany({
    where: { userId },
    select: assignmentSelect,
    orderBy: [{ project: { name: "asc" } }, { createdAt: "asc" }],
  });
  return { items: items.map(withAssignmentId), total: items.length };
}

export async function listAssignableEmployees(
  actor: Actor,
  projectId: string,
) {
  await assertCrmAdminAccess(actor);
  const project = await findProjectForAssignment(prisma, projectId);
  if (!project) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }

  const now = new Date();
  return prisma.employeeProfile.findMany({
    where: {
      isPayrollActive: true,
      user: {
        isActive: true,
        projectAssigns: { none: { projectId } },
      },
      OR: [{ terminationDate: null }, { terminationDate: { gte: now } }],
    },
    orderBy: { employeeNumber: "asc" },
    select: {
      id: true,
      userId: true,
      employeeNumber: true,
      department: { select: { id: true, nameFa: true } },
      user: {
        select: { id: true, name: true, mobile: true, role: true },
      },
    },
  });
}
