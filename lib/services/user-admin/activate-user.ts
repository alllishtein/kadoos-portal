import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import { findUserById, userDetailSelect } from "./repository";

export async function activateUser(actor: Actor, id: string) {
  await assertUserAdminAccess(actor);

  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (existing.isActive) {
    throw new UserAdminServiceError("User already active", "CONFLICT");
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id },
      data: { isActive: true },
      select: userDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "USER_ACTIVATED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: { role: user.role },
    });

    return user;
  });
}
