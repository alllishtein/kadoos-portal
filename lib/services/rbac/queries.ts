import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertCanManageRbac } from "./permissions";
import { appRoleDetailSelect, appRoleListSelect } from "./repository";

export async function listAppRoles(actor: Actor & { appRoleId?: string | null }) {
  await assertCanManageRbac(actor);
  const roles = await prisma.appRole.findMany({
    select: appRoleListSelect,
    orderBy: [{ isSystem: "desc" }, { nameFa: "asc" }, { code: "asc" }],
  });
  if (actor.role === "SUPER_ADMIN") return roles;
  return roles.filter(
    (role) =>
      role.compatibilityRole !== "SUPER_ADMIN" &&
      role.code !== "system.super_admin",
  );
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
  if (
    role &&
    actor.role !== "SUPER_ADMIN" &&
    (role.compatibilityRole === "SUPER_ADMIN" ||
      role.code === "system.super_admin")
  ) {
    return null;
  }
  return role;
}

export async function listAssignableAppRoles(
  actor: Actor & { appRoleId?: string | null },
) {
  await assertCanManageRbac(actor);
  const roles = await prisma.appRole.findMany({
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
  if (actor.role === "SUPER_ADMIN") return roles;
  return roles.filter(
    (role) =>
      role.compatibilityRole !== "SUPER_ADMIN" &&
      role.code !== "system.super_admin",
  );
}
