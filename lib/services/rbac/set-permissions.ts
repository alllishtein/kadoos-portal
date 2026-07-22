import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { isPermissionKey } from "@/lib/auth/permissions/catalog";
import { ALL_PERMISSION_KEYS } from "@/lib/auth/permissions/catalog";
import { appRolePermissionsSchema } from "@/lib/validations/rbac";
import { RbacServiceError } from "./errors";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect } from "./repository";

export async function setAppRolePermissions(
  actor: Actor & { appRoleId?: string | null },
  id: string,
  raw: unknown,
) {
  await assertCanManageRbac(actor);
  const parsed = appRolePermissionsSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RbacServiceError("Invalid input", "VALIDATION");
  }

  const existing = await prisma.appRole.findUnique({ where: { id } });
  if (!existing) {
    throw new RbacServiceError("Role not found", "NOT_FOUND");
  }
  if (existing.isSystem) {
    throw new RbacServiceError(
      "Cannot edit permissions on system role",
      "VALIDATION",
    );
  }

  const keys = parsed.data.permissionKeys.filter(isPermissionKey);

  return prisma.$transaction(async (tx) => {
    await tx.appRolePermission.deleteMany({ where: { appRoleId: id } });
    if (keys.length > 0) {
      await tx.appRolePermission.createMany({
        data: keys.map((permissionKey) => ({
          appRoleId: id,
          permissionKey,
        })),
      });
    }

    const role = await tx.appRole.findUniqueOrThrow({
      where: { id },
      select: appRoleDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "RBAC_PERMISSIONS_SET",
      entityType: "AppRole",
      entityId: id,
      actorId: actor.id,
      metadata: {
        permissionCount: keys.length,
        catalogSize: ALL_PERMISSION_KEYS.length,
      },
    });

    return role;
  });
}
