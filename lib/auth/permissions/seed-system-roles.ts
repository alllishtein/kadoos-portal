import type { PrismaClient, Role } from "@prisma/client";

import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import {
  LEGACY_ROLE_PERMISSIONS,
  SYSTEM_APP_ROLE_CODES,
} from "@/lib/auth/permissions/legacy-map";

const ALL_ROLES = Object.keys(SYSTEM_APP_ROLE_CODES) as Role[];

/**
 * Idempotent upsert of system AppRoles + permission rows + User.appRoleId backfill.
 * Safe to run from seed and from migrate-follow-up scripts.
 */
export async function seedSystemAppRoles(db: PrismaClient) {
  for (const role of ALL_ROLES) {
    const code = SYSTEM_APP_ROLE_CODES[role];
    const permissions = LEGACY_ROLE_PERMISSIONS[role];

    const appRole = await db.appRole.upsert({
      where: { code },
      update: {
        nameFa: ROLE_LABELS_FA[role],
        isSystem: true,
        isActive: true,
        compatibilityRole: role,
      },
      create: {
        code,
        nameFa: ROLE_LABELS_FA[role],
        description: `System role mirror for ${role}`,
        isSystem: true,
        isActive: true,
        compatibilityRole: role,
      },
    });

    await db.appRolePermission.deleteMany({ where: { appRoleId: appRole.id } });
    if (permissions.length > 0) {
      await db.appRolePermission.createMany({
        data: permissions.map((permissionKey) => ({
          appRoleId: appRole.id,
          permissionKey,
        })),
        skipDuplicates: true,
      });
    }
  }

  for (const role of ALL_ROLES) {
    const code = SYSTEM_APP_ROLE_CODES[role];
    const appRole = await db.appRole.findUnique({ where: { code } });
    if (!appRole) continue;
    await db.user.updateMany({
      where: { role, OR: [{ appRoleId: null }, { appRoleId: { not: appRole.id } }] },
      data: { appRoleId: appRole.id },
    });
  }
}
