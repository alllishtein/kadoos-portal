import { Prisma } from "@prisma/client";

import { isExternalPortalRole, isPlatformRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { userChangeRoleSchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import {
  countActiveSuperAdmins,
  findUserById,
  userDetailSelect,
} from "./repository";

function isTransactionConflict(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2034",
  );
}

export async function changeUserRole(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  await assertUserAdminAccess(actor);
  const parsed = userChangeRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const { role: nextRole } = parsed.data;
  if (isPlatformRole(nextRole)) {
    throw new UserAdminServiceError(
      "Super Admin role cannot be assigned",
      "FORBIDDEN",
    );
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const existing = await findUserById(tx, id);
          if (!existing) {
            throw new UserAdminServiceError("User not found", "NOT_FOUND");
          }
          if (
            actor.role !== "SUPER_ADMIN" &&
            isPlatformRole(existing.role)
          ) {
            throw new UserAdminServiceError("User not found", "NOT_FOUND");
          }
          if (!existing.isActive) {
            throw new UserAdminServiceError(
              "Cannot change role of an inactive user",
              "CONFLICT",
            );
          }
          if (isExternalPortalRole(existing.role)) {
            throw new UserAdminServiceError(
              "Use promote for external portal users",
              "VALIDATION",
            );
          }
          if (existing.role === nextRole) {
            throw new UserAdminServiceError("Role unchanged", "CONFLICT");
          }

          if (
            actor.id === id &&
            existing.role === "SUPER_ADMIN" &&
            nextRole !== "SUPER_ADMIN"
          ) {
            throw new UserAdminServiceError(
              "Cannot demote your own SUPER_ADMIN role",
              "CONFLICT",
            );
          }

          if (
            existing.role === "SUPER_ADMIN" &&
            nextRole !== "SUPER_ADMIN"
          ) {
            const activeAdmins = await countActiveSuperAdmins(tx);
            if (activeAdmins <= 1) {
              throw new UserAdminServiceError(
                "Cannot demote the last active SUPER_ADMIN",
                "CONFLICT",
              );
            }
          }

          const user = await tx.user.update({
            where: { id },
            data: { role: nextRole },
            select: userDetailSelect,
          });

          await appendGapAuditEvent(tx, {
            module: "USER_ADMIN",
            eventType: "USER_ROLE_CHANGED",
            entityType: "User",
            entityId: user.id,
            actorId: actor.id,
            metadata: {
              fromRole: existing.role,
              toRole: nextRole,
            },
          });

          return user;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (isTransactionConflict(error) && attempt < 2) continue;
      throw error;
    }
  }

  throw new UserAdminServiceError("User role update conflict", "CONFLICT");
}
