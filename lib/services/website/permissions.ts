/**
 * Website CMS permissions — SUPER_ADMIN always full access;
 * WebsiteCmsMembership grants Website-specific roles (Sprint 14).
 * Does not alter ERP Role enum / User Admin.
 */

import type { Role, WebsiteCmsRole } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { isSiteFeatureEnabled } from "@/lib/services/site-features";

import { WebsiteServiceError } from "./errors";

export type WebsiteCapability =
  | "VIEW"
  | "EDIT"
  | "SUBMIT_REVIEW"
  | "REVIEW"
  | "APPROVE"
  | "PUBLISH"
  | "MANAGE_MEDIA"
  | "MANAGE_FORMS"
  | "MANAGE_SETTINGS"
  | "MANAGE_MEMBERS"
  | "MANAGE_QA";

const ROLE_CAPABILITIES: Record<WebsiteCmsRole, WebsiteCapability[]> = {
  VIEWER: ["VIEW"],
  EDITOR: ["VIEW", "EDIT", "SUBMIT_REVIEW", "MANAGE_MEDIA", "MANAGE_FORMS"],
  REVIEWER: ["VIEW", "EDIT", "SUBMIT_REVIEW", "REVIEW", "APPROVE"],
  PUBLISHER: [
    "VIEW",
    "EDIT",
    "SUBMIT_REVIEW",
    "REVIEW",
    "APPROVE",
    "PUBLISH",
    "MANAGE_MEDIA",
    "MANAGE_FORMS",
  ],
  WEBSITE_ADMIN: [
    "VIEW",
    "EDIT",
    "SUBMIT_REVIEW",
    "REVIEW",
    "APPROVE",
    "PUBLISH",
    "MANAGE_MEDIA",
    "MANAGE_FORMS",
    "MANAGE_SETTINGS",
    "MANAGE_MEMBERS",
    "MANAGE_QA",
  ],
};

const ALL_CAPABILITIES = ROLE_CAPABILITIES.WEBSITE_ADMIN;

export function canAccessWebsiteCms(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/**
 * Sync gate used by admin pages (role-only). Membership is checked async in services.
 * SUPER_ADMIN always; others must have an active WebsiteCmsMembership (checked via assert).
 */
export function canAccessWebsiteCmsSync(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** Reserved CONTENT_EDITOR path — membership EDITOR+ can edit. */
export function canEditWebsiteContent(role: Role): boolean {
  return canAccessWebsiteCms(role);
}

export async function getWebsiteMembership(userId: string) {
  return prisma.websiteCmsMembership.findFirst({
    where: { userId, isActive: true, deletedAt: null },
  });
}

export async function resolveWebsiteCapabilities(
  actor: Actor,
): Promise<WebsiteCapability[]> {
  if (actor.role === "SUPER_ADMIN") {
    return [...ALL_CAPABILITIES];
  }
  if (await hasPermission(actor, "website.admin")) {
    return [...ALL_CAPABILITIES];
  }
  if (await hasPermission(actor, "website.forms")) {
    return ["VIEW", "MANAGE_FORMS"];
  }
  const membership = await getWebsiteMembership(actor.id);
  if (!membership) return [];
  if (!(await isSiteFeatureEnabled("website"))) return [];
  return [...ROLE_CAPABILITIES[membership.role]];
}

export async function hasWebsiteCapability(
  actor: Actor,
  capability: WebsiteCapability,
): Promise<boolean> {
  const caps = await resolveWebsiteCapabilities(actor);
  return caps.includes(capability);
}

export async function canAccessWebsiteCmsAsync(actor: Actor): Promise<boolean> {
  if (actor.role === "SUPER_ADMIN") return true;
  if (await hasPermission(actor, "website.admin")) return true;
  if (await hasPermission(actor, "website.forms")) return true;
  const membership = await getWebsiteMembership(actor.id);
  if (!membership) return false;
  return isSiteFeatureEnabled("website");
}

export async function assertWebsiteCmsAccess(actor: Actor) {
  const ok = await canAccessWebsiteCmsAsync(actor);
  if (!ok) {
    throw new WebsiteServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertWebsiteCapability(
  actor: Actor,
  capability: WebsiteCapability,
) {
  const ok = await hasWebsiteCapability(actor, capability);
  if (!ok) {
    throw new WebsiteServiceError("Forbidden", "FORBIDDEN");
  }
}

export function capabilitiesForRole(role: WebsiteCmsRole): WebsiteCapability[] {
  return [...ROLE_CAPABILITIES[role]];
}
