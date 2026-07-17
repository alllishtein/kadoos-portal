import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { userChangeRoleSchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import {
  countActiveSuperAdmins,
  findUserById,
  userDetailSelect,
} from "./repository";

export async function changeUserRole(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  assertUserAdminAccess(actor);
  const parsed = userChangeRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const { role: nextRole } = parsed.data;
  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new UserAdminServiceError(
      "Cannot change role of an inactive user",
      "CONFLICT",
    );
  }
  if (existing.role === "EXTERNAL_USER") {
    throw new UserAdminServiceError(
      "Use promote for EXTERNAL_USER",
      "VALIDATION",
    );
  }
  if (existing.role === nextRole) {
    throw new UserAdminServiceError("Role unchanged", "CONFLICT");
  }

  if (actor.id === id && existing.role === "SUPER_ADMIN" && nextRole !== "SUPER_ADMIN") {
    throw new UserAdminServiceError(
      "Cannot demote your own SUPER_ADMIN role",
      "CONFLICT",
    );
  }

  if (existing.role === "SUPER_ADMIN" && nextRole !== "SUPER_ADMIN") {
    const activeAdmins = await countActiveSuperAdmins(prisma);
    if (activeAdmins <= 1) {
      throw new UserAdminServiceError(
        "Cannot demote the last active SUPER_ADMIN",
        "CONFLICT",
      );
    }
  }

  return prisma.user.update({
    where: { id },
    data: { role: nextRole },
    select: userDetailSelect,
  });
}
