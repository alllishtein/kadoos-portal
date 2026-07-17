import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

/**
 * ProjectAssignment has a composite key and no standalone id. Within a project,
 * the assignment id exposed to routes/UI is its userId.
 */
export const assignmentSelect = {
  projectId: true,
  userId: true,
  createdAt: true,
  project: {
    select: {
      id: true,
      name: true,
      code: true,
      isActive: true,
      companyId: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      mobile: true,
      role: true,
      isActive: true,
      employeeProfile: {
        select: {
          id: true,
          employeeNumber: true,
          department: {
            select: { id: true, nameFa: true, slug: true },
          },
        },
      },
    },
  },
} satisfies Prisma.ProjectAssignmentSelect;

export async function findProjectForAssignment(
  db: DbClient,
  projectId: string,
) {
  return db.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      companyId: true,
      isActive: true,
    },
  });
}

export async function findEmployeeUserForAssignment(
  db: DbClient,
  userId: string,
) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      isActive: true,
      role: true,
      employeeProfile: {
        select: {
          id: true,
          employeeNumber: true,
          isPayrollActive: true,
          terminationDate: true,
          departmentId: true,
        },
      },
    },
  });
}

export async function findProjectAssignment(
  db: DbClient,
  projectId: string,
  userId: string,
) {
  return db.projectAssignment.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: assignmentSelect,
  });
}

export async function countInProgressVisitsForAssignment(
  db: DbClient,
  projectId: string,
  userId: string,
) {
  return db.siteVisit.count({
    where: {
      projectId,
      status: "IN_PROGRESS",
      participants: { some: { userId } },
    },
  });
}
