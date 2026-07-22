import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { appRoleUpdateSchema } from "@/lib/validations/rbac";
import { RbacServiceError } from "./errors";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect } from "./repository";

export async function updateAppRole(
  actor: Actor & { appRoleId?: string | null },
  id: string,
  raw: unknown,
) {
  await assertCanManageRbac(actor);
  const parsed = appRoleUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RbacServiceError("Invalid input", "VALIDATION");
  }

  const existing = await prisma.appRole.findUnique({ where: { id } });
  if (!existing) {
    throw new RbacServiceError("Role not found", "NOT_FOUND");
  }
  if (existing.isSystem && parsed.data.compatibilityRole !== undefined) {
    throw new RbacServiceError(
      "Cannot change compatibilityRole on system role",
      "VALIDATION",
    );
  }

  const data = parsed.data;
  return prisma.$transaction(async (tx) => {
    const role = await tx.appRole.update({
      where: { id },
      data: {
        ...(data.nameFa !== undefined ? { nameFa: data.nameFa } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.compatibilityRole !== undefined && !existing.isSystem
          ? { compatibilityRole: data.compatibilityRole }
          : {}),
      },
      select: appRoleDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "RBAC_ROLE_UPDATED",
      entityType: "AppRole",
      entityId: role.id,
      actorId: actor.id,
      metadata: { fields: Object.keys(data) },
    });

    return role;
  });
}
