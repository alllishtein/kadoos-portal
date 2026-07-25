import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { CrmAdminServiceError } from "./errors";

/** Organization admin (companies + projects) — SUPER_ADMIN and HR_MANAGER only. */
export function canAccessCrmAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

export async function assertCrmAdminAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.CRM_ADMIN);
  if (!canAccessCrmAdmin(actor.role)) {
    throw new CrmAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
