import type { Role } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
} from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "./errors";

/** @deprecated Prefer async hasUserAdminAccess(actor). */
export function canAccessUserAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export async function hasUserAdminAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, ["users.read", "users.manage"]);
}

export async function assertUserAdminAccess(actor: Actor) {
  if (!(await hasPermission(actor, "users.manage"))) {
    throw new UserAdminServiceError("Forbidden", "FORBIDDEN");
  }
}
