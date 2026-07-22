import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { projectAssignmentCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  assignmentSelect,
  findEmployeeUserForAssignment,
  findProjectAssignment,
  findProjectForAssignment,
} from "./repository";

function isUniqueViolation(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002",
  );
}

export async function assignProjectMember(
  actor: Actor,
  projectId: string,
  raw: unknown,
) {
  await assertCrmAdminAccess(actor);
  const parsed = projectAssignmentCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid assignment input", "VALIDATION");
  }
  const { userId } = parsed.data;

  const [project, employee, existing] = await Promise.all([
    findProjectForAssignment(prisma, projectId),
    findEmployeeUserForAssignment(prisma, userId),
    findProjectAssignment(prisma, projectId, userId),
  ]);

  if (!project) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }
  if (!project.isActive) {
    throw new CrmAdminServiceError(
      "Cannot assign to inactive project",
      "CONFLICT",
    );
  }
  if (!employee?.employeeProfile) {
    throw new CrmAdminServiceError("Employee not found", "NOT_FOUND");
  }
  if (
    !employee.isActive ||
    !employee.employeeProfile.isPayrollActive ||
    (employee.employeeProfile.terminationDate &&
      employee.employeeProfile.terminationDate < new Date())
  ) {
    throw new CrmAdminServiceError("Employee is inactive", "CONFLICT");
  }
  if (existing) {
    throw new CrmAdminServiceError(
      "Employee already assigned to project",
      "CONFLICT",
    );
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const assignment = await tx.projectAssignment.create({
        data: { projectId, userId },
        select: assignmentSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "CRM_ADMIN",
        eventType: "ASSIGNMENT_CREATED",
        entityType: "ProjectAssignment",
        entityId: `${projectId}:${userId}`,
        actorId: actor.id,
        metadata: { projectId, userId },
      });

      return { ...assignment, id: assignment.userId };
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CrmAdminServiceError(
        "Employee already assigned to project",
        "CONFLICT",
      );
    }
    throw error;
  }
}
