import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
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
  await assertUserAdminAccess(actor);
  const parsed = userUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new UserAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }

  const data = parsed.data;
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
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

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "USER_UPDATED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: {
        fields: Object.keys(data),
      },
    });

    return user;
  });
}
