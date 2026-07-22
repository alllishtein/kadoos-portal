import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { isPermissionKey } from "@/lib/auth/permissions/catalog";
import { appRoleCreateSchema } from "@/lib/validations/rbac";
import { RbacServiceError } from "./errors";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect } from "./repository";

export async function createAppRole(
  actor: Actor & { appRoleId?: string | null },
  raw: unknown,
) {
  await assertCanManageRbac(actor);
  const parsed = appRoleCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RbacServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  if (data.code.startsWith("system.")) {
    throw new RbacServiceError(
      "Custom role code cannot use system. prefix",
      "VALIDATION",
    );
  }

  const keys = data.permissionKeys.filter(isPermissionKey);
  const taken = await prisma.appRole.findUnique({
    where: { code: data.code },
    select: { id: true },
  });
  if (taken) {
    throw new RbacServiceError("Role code already exists", "CONFLICT");
  }

  return prisma.$transaction(async (tx) => {
    const role = await tx.appRole.create({
      data: {
        code: data.code,
        nameFa: data.nameFa,
        description: data.description ?? null,
        isSystem: false,
        isActive: true,
        compatibilityRole: data.compatibilityRole,
        permissions: {
          create: keys.map((permissionKey) => ({ permissionKey })),
        },
      },
      select: appRoleDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "USER_ADMIN",
      eventType: "RBAC_ROLE_CREATED",
      entityType: "AppRole",
      entityId: role.id,
      actorId: actor.id,
      metadata: {
        code: role.code,
        compatibilityRole: role.compatibilityRole,
        permissionCount: keys.length,
      },
    });

    return role;
  });
}
