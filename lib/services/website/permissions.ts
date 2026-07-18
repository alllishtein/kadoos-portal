/**
 * Website CMS bounded context — SUPER_ADMIN only (future CONTENT_EDITOR reserved).
 */

import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";

import { WebsiteServiceError } from "./errors";

export function canAccessWebsiteCms(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** Reserved for a future CONTENT_EDITOR capability — not implemented yet. */
export function canEditWebsiteContent(role: Role): boolean {
  return canAccessWebsiteCms(role);
}

export function assertWebsiteCmsAccess(actor: Actor) {
  if (!canAccessWebsiteCms(actor.role)) {
    throw new WebsiteServiceError("Forbidden", "FORBIDDEN");
  }
}
