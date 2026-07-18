import type { Role } from "@prisma/client";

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
