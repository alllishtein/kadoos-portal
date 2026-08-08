import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { assignAppRoleSchema } from "@/lib/validations/rbac";
import { userDetailSelect } from "@/lib/services/user-admin/repository";
import { RbacServiceError } from "./errors";
import { assertCanManageRbac } from "./permissions";

export async function assignAppRoleToUser(
  actor: Actor & { appRoleId?: string | null },
  userId: string,
  raw: unknown,
) {
  await assertCanManageRbac(actor);
  const parsed = assignAppRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RbacServiceError("Invalid input", "VALIDATION");
  }

  const appRole = await prisma.appRole.findUnique({
    where: { id: parsed.data.appRoleId },
  });
  if (!appRole || !appRole.isActive) {
    throw new RbacServiceError("Role not found or inactive", "NOT_FOUND");
  }
  if (
    appRole.compatibilityRole === "SUPER_ADMIN" ||
    appRole.code === "system.super_admin"
  ) {
    throw new RbacServiceError(
      "Super Admin role cannot be assigned",
      "FORBIDDEN",
    );
  }

  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing) {
    throw new RbacServiceError("User not found", "NOT_FOUND");
  }
  if (
    actor.role !== "SUPER_ADMIN" &&
    existing.role === "SUPER_ADMIN"
  ) {
    throw new RbacServiceError("User not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new RbacServiceError("Cannot assign role to inactive user", "CONFLICT");
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        appRoleId: appRole.id,
        role: appRole.compatibilityRole,
      },
      select: userDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "USER_APPROLE_ASSIGNED",
      entityType: "User",
      entityId: userId,
      actorId: actor.id,
      metadata: {
        appRoleId: appRole.id,
        appRoleCode: appRole.code,
        fromRole: existing.role,
        toRole: appRole.compatibilityRole,
        fromAppRoleId: existing.appRoleId,
      },
    });

    return user;
  });
}
