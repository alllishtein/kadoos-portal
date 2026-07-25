import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { UserAdminServiceError } from "./errors";

/** User administration — SUPER_ADMIN only. */
export function canAccessUserAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export async function assertUserAdminAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.USER_ADMIN);
  if (!canAccessUserAdmin(actor.role)) {
    throw new UserAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
