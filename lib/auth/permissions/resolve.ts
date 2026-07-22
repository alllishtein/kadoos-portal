import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { isPermissionKey, type PermissionKey } from "./catalog";
import { LEGACY_ROLE_PERMISSIONS } from "./legacy-map";

export type PermissionActor = {
  id: string;
  role: Role;
  appRoleId?: string | null;
};

async function loadAppRolePermissionKeys(
  appRoleId: string,
): Promise<PermissionKey[]> {
  const rows = await prisma.appRolePermission.findMany({
    where: { appRoleId },
    select: { permissionKey: true },
  });
  return rows
    .map((row) => row.permissionKey)
    .filter(isPermissionKey);
}

/**
 * Dual-read resolver (ADR-037): AppRole matrix if assigned, else legacy Role map.
 * When `appRoleId` is null (non–SUPER_ADMIN), logs a one-line deprecation warn
 * so M4 can track remaining dual-read holders.
 */
export async function resolvePermissionSet(
  actor: PermissionActor,
): Promise<ReadonlySet<PermissionKey>> {
  if (actor.role === "SUPER_ADMIN") {
    return new Set(LEGACY_ROLE_PERMISSIONS.SUPER_ADMIN);
  }

  if (actor.appRoleId) {
    const keys = await loadAppRolePermissionKeys(actor.appRoleId);
    return new Set(keys);
  }

  if (process.env.NODE_ENV !== "test") {
    console.warn(
      `[rbac] actor ${actor.id} role=${actor.role} has null appRoleId; using legacy Role map (deprecated)`,
    );
  }

  return new Set(LEGACY_ROLE_PERMISSIONS[actor.role] ?? []);
}

export async function hasPermission(
  actor: PermissionActor,
  key: PermissionKey,
): Promise<boolean> {
  const set = await resolvePermissionSet(actor);
  return set.has(key);
}

export async function assertPermission(
  actor: PermissionActor,
  key: PermissionKey,
): Promise<void> {
  if (!(await hasPermission(actor, key))) {
    const error = new Error("FORBIDDEN");
    error.name = "ForbiddenError";
    throw error;
  }
}

export async function hasAnyPermission(
  actor: PermissionActor,
  keys: PermissionKey[],
): Promise<boolean> {
  const set = await resolvePermissionSet(actor);
  return keys.some((key) => set.has(key));
}
