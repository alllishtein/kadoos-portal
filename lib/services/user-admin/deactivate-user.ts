import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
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

export async function deactivateUser(actor: Actor, id: string) {
  await assertUserAdminAccess(actor);

  if (actor.id === id) {
    throw new UserAdminServiceError(
      "Cannot deactivate your own account",
      "CONFLICT",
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
          if (!existing.isActive) {
            throw new UserAdminServiceError(
              "User already inactive",
              "CONFLICT",
            );
          }

          if (existing.role === "SUPER_ADMIN") {
            const activeAdmins = await countActiveSuperAdmins(tx);
            if (activeAdmins <= 1) {
              throw new UserAdminServiceError(
                "Cannot deactivate the last active SUPER_ADMIN",
                "CONFLICT",
              );
            }
          }

          const user = await tx.user.update({
            where: { id },
            data: { isActive: false },
            select: userDetailSelect,
          });

          await appendGapAuditEvent(tx, {
            module: "USER_ADMIN",
            eventType: "USER_DEACTIVATED",
            entityType: "User",
            entityId: user.id,
            actorId: actor.id,
            metadata: { role: user.role },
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

  throw new UserAdminServiceError(
    "User deactivation conflict",
    "CONFLICT",
  );
}
