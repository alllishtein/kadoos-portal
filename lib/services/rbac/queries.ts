import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect, appRoleListSelect } from "./repository";

export async function listAppRoles(actor: Actor & { appRoleId?: string | null }) {
  await assertCanManageRbac(actor);
  return prisma.appRole.findMany({
    select: appRoleListSelect,
    orderBy: [{ isSystem: "desc" }, { nameFa: "asc" }, { code: "asc" }],
  });
}

export async function getAppRole(
  actor: Actor & { appRoleId?: string | null },
  id: string,
) {
  await assertCanManageRbac(actor);
  return prisma.appRole.findUnique({
    where: { id },
    select: appRoleDetailSelect,
  });
}

export async function listAssignableAppRoles(
  actor: Actor & { appRoleId?: string | null },
) {
  await assertCanManageRbac(actor);
  return prisma.appRole.findMany({
    where: { isActive: true },
    select: {
      id: true,
      code: true,
      nameFa: true,
      isSystem: true,
      compatibilityRole: true,
    },
    orderBy: [{ isSystem: "desc" }, { nameFa: "asc" }],
  });
}
