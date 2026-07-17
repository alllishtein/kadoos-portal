import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import { findUserById, userDetailSelect } from "./repository";

export async function activateUser(actor: Actor, id: string) {
  assertUserAdminAccess(actor);

  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (existing.isActive) {
    throw new UserAdminServiceError("User already active", "CONFLICT");
  }

  return prisma.user.update({
    where: { id },
    data: { isActive: true },
    select: userDetailSelect,
  });
}
