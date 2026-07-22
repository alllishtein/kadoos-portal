import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { RbacServiceError } from "./errors";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect } from "./repository";

export async function deactivateAppRole(
  actor: Actor & { appRoleId?: string | null },
  id: string,
) {
  await assertCanManageRbac(actor);

  const existing = await prisma.appRole.findUnique({
    where: { id },
    include: { _count: { select: { users: true } } },
  });
  if (!existing) {
    throw new RbacServiceError("Role not found", "NOT_FOUND");
  }
  if (existing.isSystem) {
    throw new RbacServiceError("Cannot deactivate system role", "VALIDATION");
  }
  if (!existing.isActive) {
    throw new RbacServiceError("Role already inactive", "CONFLICT");
  }
  if (existing._count.users > 0) {
    throw new RbacServiceError(
      "Cannot deactivate role with assigned users",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    const role = await tx.appRole.update({
      where: { id },
      data: { isActive: false },
      select: appRoleDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "RBAC_ROLE_DEACTIVATED",
      entityType: "AppRole",
      entityId: id,
      actorId: actor.id,
      metadata: { code: role.code },
    });

    return role;
  });
}
