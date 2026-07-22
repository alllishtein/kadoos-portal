import type { Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";

/** @deprecated Prefer async hasNotificationAdminAccess(actor). */
export function canManageNotificationTemplates(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** @deprecated Prefer async hasNotificationAdminAccess(actor). */
export function canRunNotificationDispatch(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** @deprecated Prefer async hasNotificationAdminAccess(actor). */
export function canViewNotificationDeliveries(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** @deprecated Prefer async hasNotificationAdminAccess(actor). */
export function canManageNotificationDeliveries(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canAccessOwnNotifications(role: Role): boolean {
  void role;
  return true;
}

export async function hasNotificationAdminAccess(
  actor: Actor,
): Promise<boolean> {
  return hasPermission(actor, "notifications.admin");
}

export async function assertNotificationAdmin(actor: Actor): Promise<void> {
  if (!(await hasNotificationAdminAccess(actor))) {
    const error = new Error("Forbidden");
    (error as Error & { code: string }).code = "FORBIDDEN";
    throw error;
  }
}
