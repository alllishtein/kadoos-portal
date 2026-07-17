import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "./errors";

/** User administration — SUPER_ADMIN only. */
export function canAccessUserAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function assertUserAdminAccess(actor: Actor) {
  if (!canAccessUserAdmin(actor.role)) {
    throw new UserAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
