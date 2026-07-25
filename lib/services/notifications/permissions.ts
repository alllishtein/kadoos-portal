import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { NotificationServiceError } from "@/lib/services/notifications/errors";

export function canManageNotificationTemplates(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canRunNotificationDispatch(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** N4b delivery observability (list / summary / detail). */
export function canViewNotificationDeliveries(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** N4b delivery operations (retry / cancel / stale recovery). */
export function canManageNotificationDeliveries(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canAccessOwnNotifications(role: Role): boolean {
  void role;
  return true;
}

/** Templates, deliveries, dispatch admin UI — licensed; inbox/prefs exempt. */
export async function assertNotificationsAdminAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.NOTIFICATIONS);
  if (actor.role !== "SUPER_ADMIN") {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
}
