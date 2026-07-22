import type { Role } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
} from "@/lib/auth/permissions/resolve";
import { isExternalPortalRole } from "@/lib/constants/roles";
import type { Actor } from "@/lib/services/crm/visibility";

export type AuditServiceErrorCode =
  | "FORBIDDEN"
  | "UNAUTHORIZED"
  | "VALIDATION";

export class AuditServiceError extends Error {
  constructor(
    message: string,
    public readonly code: AuditServiceErrorCode,
  ) {
    super(message);
    this.name = "AuditServiceError";
  }
}

/** @deprecated Prefer async hasAuditAdminAccess(actor). */
export function canAccessAuditAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export async function hasAuditAdminAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, ["audit.read", "audit.export"]);
}

export async function hasAuditExportAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "audit.export");
}

export async function assertAuditAdmin(actor: Actor): Promise<void> {
  if (!(await hasAuditAdminAccess(actor))) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertAuditExportAccess(actor: Actor): Promise<void> {
  if (!(await hasAuditExportAccess(actor))) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }
}

/**
 * Profile activity is actor-only self history for active staff.
 * External portal roles have no audit access (ADR-028).
 */
export function canAccessProfileActivity(role: Role): boolean {
  return !isExternalPortalRole(role);
}

export function assertProfileActivityAccess(actor: Actor): void {
  if (!canAccessProfileActivity(actor.role)) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }
}
