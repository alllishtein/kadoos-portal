import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import {
  countActiveSuperAdmins,
  findUserById,
  userDetailSelect,
} from "./repository";

export async function deactivateUser(actor: Actor, id: string) {
  assertUserAdminAccess(actor);

  if (actor.id === id) {
    throw new UserAdminServiceError(
      "Cannot deactivate your own account",
      "CONFLICT",
    );
  }

  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new UserAdminServiceError("User already inactive", "CONFLICT");
  }

  if (existing.role === "SUPER_ADMIN") {
    const activeAdmins = await countActiveSuperAdmins(prisma);
    if (activeAdmins <= 1) {
      throw new UserAdminServiceError(
        "Cannot deactivate the last active SUPER_ADMIN",
        "CONFLICT",
      );
    }
  }

  return prisma.user.update({
    where: { id },
    data: { isActive: false },
    select: userDetailSelect,
  });
}
