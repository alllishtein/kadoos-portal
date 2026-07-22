import type { Role } from "@prisma/client";

import { hasAnyPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "./errors";

/** @deprecated Prefer async hasCrmAdminAccess(actor). */
export function canAccessCrmAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

export async function hasCrmAdminAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, [
    "org.companies",
    "org.projects",
    "org.departments",
  ]);
}

export async function assertCrmAdminAccess(actor: Actor) {
  if (!(await hasCrmAdminAccess(actor))) {
    throw new CrmAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
