import { isExternalPortalRole, isPlatformRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { userPromoteSchema } from "@/lib/validations/users";
import { UserAdminServiceError } from "./errors";
import { assertUserAdminAccess } from "./permissions";
import { findUserById, userDetailSelect } from "./repository";

/** Promote an external portal user to an internal staff role. */
export async function promoteExternalUser(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  await assertUserAdminAccess(actor);
  const parsed = userPromoteSchema.safeParse(raw);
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
  const existing = await findUserById(prisma, id);
  if (!existing) {
    throw new UserAdminServiceError("User not found", "NOT_FOUND");
  }
  if (!isExternalPortalRole(existing.role)) {
    throw new UserAdminServiceError(
      "Only external portal users can be promoted",
      "CONFLICT",
    );
  }
  if (!existing.isActive) {
    throw new UserAdminServiceError(
      "Cannot promote an inactive user",
      "CONFLICT",
    );
  }

  const fromRole = existing.role;

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id },
      data: { role: nextRole },
      select: userDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "USER_PROMOTED",
      entityType: "User",
      entityId: user.id,
      actorId: actor.id,
      metadata: {
        fromRole,
        toRole: nextRole,
      },
    });

    return user;
  });
}
