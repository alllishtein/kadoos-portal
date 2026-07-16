import type { Role } from "@prisma/client";

export function canManageNotificationTemplates(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canRunNotificationDispatch(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function canAccessOwnNotifications(_role: Role): boolean {
  return true;
}
