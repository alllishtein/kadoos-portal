import {
  ALL_PERMISSION_KEYS,
  isPermissionKey,
  type PermissionKey,
} from "./catalog";
import { LEGACY_ROLE_PERMISSIONS } from "./legacy-map";
import { getPermissionKeysAllowedByFeatures } from "@/lib/services/site-features";
import type { Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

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

function intersectPermissions(
  base: ReadonlySet<PermissionKey>,
  allowed: ReadonlySet<PermissionKey>,
): ReadonlySet<PermissionKey> {
  const out = new Set<PermissionKey>();
  for (const key of base) {
    if (allowed.has(key)) out.add(key);
  }
  return out;
}

/**
 * Dual-read resolver (ADR-037): AppRole matrix if assigned, else legacy Role map.
 * SUPER_ADMIN always gets the full catalog (platform owner).
 * Everyone else is intersected with enabled site features.
 */
export async function resolvePermissionSet(
  actor: PermissionActor,
): Promise<ReadonlySet<PermissionKey>> {
  if (actor.role === "SUPER_ADMIN") {
    return new Set(ALL_PERMISSION_KEYS);
  }

  let base: ReadonlySet<PermissionKey>;
  if (actor.appRoleId) {
    base = new Set(await loadAppRolePermissionKeys(actor.appRoleId));
  } else {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        `[rbac] actor ${actor.id} role=${actor.role} has null appRoleId; using legacy Role map (deprecated)`,
      );
    }
    base = new Set(LEGACY_ROLE_PERMISSIONS[actor.role] ?? []);
  }

  const allowedByFeatures = await getPermissionKeysAllowedByFeatures();
  return intersectPermissions(base, allowedByFeatures);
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
