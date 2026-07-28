import { prisma } from "@/lib/db/prisma";
import { isStaffRole } from "@/lib/constants/roles";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { ensureDepartmentChatRoomBestEffort } from "@/lib/services/messenger/rooms/sync-department";
import { departmentOperatorCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  departmentOperatorSelect,
  findDepartmentForOperators,
  findDepartmentOperator,
  findOperatorUser,
} from "./repository";

function isUniqueViolation(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002",
  );
}

export async function assignDepartmentOperator(
  actor: Actor,
  departmentId: string,
  raw: unknown,
) {
  await assertCrmAdminAccess(actor);
  const parsed = departmentOperatorCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid operator input", "VALIDATION");
  }
  const { userId } = parsed.data;

  const [department, user, existing] = await Promise.all([
    findDepartmentForOperators(prisma, departmentId),
    findOperatorUser(prisma, userId),
    findDepartmentOperator(prisma, departmentId, userId),
  ]);
  if (!department) {
    throw new CrmAdminServiceError("Department not found", "NOT_FOUND");
  }
  if (!department.isActive) {
    throw new CrmAdminServiceError(
      "Cannot assign operator to inactive department",
      "CONFLICT",
    );
  }
  if (!user) {
    throw new CrmAdminServiceError("User not found", "NOT_FOUND");
  }
  if (!user.isActive) {
    throw new CrmAdminServiceError("User is inactive", "CONFLICT");
  }
  if (!isStaffRole(user.role)) {
    throw new CrmAdminServiceError(
      "External user cannot be a department operator",
      "VALIDATION",
    );
  }
  if (existing) {
    throw new CrmAdminServiceError(
      "User already assigned as department operator",
      "CONFLICT",
    );
  }

  try {
    const operator = await prisma.$transaction(async (tx) => {
      const row = await tx.departmentOperator.create({
        data: { departmentId, userId },
        select: departmentOperatorSelect,
      });

      await appendGapAuditEvent(tx, {
        module: "CRM_ADMIN",
        eventType: "OPERATOR_ASSIGNED",
        entityType: "DepartmentOperator",
        entityId: `${departmentId}:${userId}`,
        actorId: actor.id,
        metadata: { departmentId, userId },
      });

      return row;
    });

    ensureDepartmentChatRoomBestEffort(departmentId);
    return operator;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CrmAdminServiceError(
        "User already assigned as department operator",
        "CONFLICT",
      );
    }
    throw error;
  }
}
