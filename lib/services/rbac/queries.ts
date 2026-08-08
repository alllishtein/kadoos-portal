import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertUserAdminAccess } from "@/lib/services/user-admin/permissions";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect, appRoleListSelect } from "./repository";

function isSuperAdminAppRole(role: {
  compatibilityRole: string;
  code: string;
}): boolean {
  return (
    role.compatibilityRole === "SUPER_ADMIN" ||
    role.code === "system.super_admin"
  );
}

export async function listAppRoles(actor: Actor & { appRoleId?: string | null }) {
  await assertCanManageRbac(actor);
  const roles = await prisma.appRole.findMany({
    select: appRoleListSelect,
    orderBy: [{ isSystem: "desc" }, { nameFa: "asc" }, { code: "asc" }],
  });
  // Single platform owner — never list Super Admin as an assignable/editable pack.
  return roles.filter((role) => !isSuperAdminAppRole(role));
}

export async function getAppRole(
  actor: Actor & { appRoleId?: string | null },
  id: string,
) {
  await assertCanManageRbac(actor);
  const role = await prisma.appRole.findUnique({
    where: { id },
    select: appRoleDetailSelect,
  });
  if (!role || isSuperAdminAppRole(role)) {
    return null;
  }
  return role;
}

export async function listAssignableAppRoles(
  actor: Actor & { appRoleId?: string | null },
) {
  await assertCanManageRbac(actor);
  return listActiveAssignableAppRoles();
}

/** Same options as RBAC assign UI; gated by user-admin (create staff). */
export async function listAssignableAppRolesForUserAdmin(
  actor: Actor & { appRoleId?: string | null },
) {
  await assertUserAdminAccess(actor);
  return listActiveAssignableAppRoles();
}

async function listActiveAssignableAppRoles() {
  const roles = await prisma.appRole.findMany({
    where: {
      isActive: true,
      NOT: {
        OR: [
          { compatibilityRole: "SUPER_ADMIN" },
          { code: "system.super_admin" },
        ],
      },
    },
    select: {
      id: true,
      code: true,
      nameFa: true,
      isSystem: true,
      compatibilityRole: true,
    },
    orderBy: [{ isSystem: "desc" }, { nameFa: "asc" }],
  });
  return roles;
}
