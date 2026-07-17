import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "./errors";

/** Organization admin (companies + projects) — SUPER_ADMIN and HR_MANAGER only. */
export function canAccessCrmAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

export function assertCrmAdminAccess(actor: Actor) {
  if (!canAccessCrmAdmin(actor.role)) {
    throw new CrmAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
