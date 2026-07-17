import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { userUpdateSchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import { findUserById, userDetailSelect } from "./repository";

export async function updateUserProfile(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  assertUserAdminAccess(actor);
  const parsed = userUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }

  const data = parsed.data;
  return prisma.user.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.accountKind !== undefined
        ? { accountKind: data.accountKind }
        : {}),
    },
    select: userDetailSelect,
  });
}
