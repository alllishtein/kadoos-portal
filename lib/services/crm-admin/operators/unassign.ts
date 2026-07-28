import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { ensureDepartmentChatRoomBestEffort } from "@/lib/services/messenger/rooms/sync-department";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  countActiveDepartmentOperators,
  countDepartmentOperators,
  findDepartmentForOperators,
  findDepartmentOperator,
} from "./repository";

function isTransactionConflict(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2034",
  );
}

export async function removeDepartmentOperator(
  actor: Actor,
  departmentId: string,
  userId: string,
) {
  await assertCrmAdminAccess(actor);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const operator = await prisma.$transaction(
        async (tx) => {
          const [department, operator, operatorCount, activeOperatorCount] =
            await Promise.all([
              findDepartmentForOperators(tx, departmentId),
              findDepartmentOperator(tx, departmentId, userId),
              countDepartmentOperators(tx, departmentId),
              countActiveDepartmentOperators(tx, departmentId),
            ]);
          if (!department) {
            throw new CrmAdminServiceError(
              "Department not found",
              "NOT_FOUND",
            );
          }
          if (!department.isActive) {
            throw new CrmAdminServiceError(
              "Cannot manage inactive department",
              "CONFLICT",
            );
          }
          if (!operator) {
            throw new CrmAdminServiceError("Operator not found", "NOT_FOUND");
          }
          if (operatorCount <= 1) {
            throw new CrmAdminServiceError(
              actor.id === userId
                ? "Cannot remove yourself as the last department operator"
                : "Cannot remove the last department operator",
              "CONFLICT",
            );
          }
          if (operator.user.isActive && activeOperatorCount <= 1) {
            throw new CrmAdminServiceError(
              "Cannot remove the last active department operator",
              "CONFLICT",
            );
          }

          await tx.departmentOperator.delete({
            where: { departmentId_userId: { departmentId, userId } },
          });

          await appendGapAuditEvent(tx, {
            module: "CRM_ADMIN",
            eventType: "OPERATOR_REMOVED",
            entityType: "DepartmentOperator",
            entityId: `${departmentId}:${userId}`,
            actorId: actor.id,
            metadata: { departmentId, userId },
          });

          return operator;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );

      ensureDepartmentChatRoomBestEffort(departmentId);
      return operator;
    } catch (error) {
      if (isTransactionConflict(error) && attempt < 2) continue;
      throw error;
    }
  }

  throw new CrmAdminServiceError("Operator update conflict", "CONFLICT");
}
