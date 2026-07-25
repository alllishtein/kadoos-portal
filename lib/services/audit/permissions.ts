import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";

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

/** Global audit feed v1 is intentionally SUPER_ADMIN-only (ADR-028). */
export function canAccessAuditAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export async function assertAuditAdmin(actor: Actor): Promise<void> {
  await assertModuleLicensed(LicensedModule.AUDIT);
  if (!canAccessAuditAdmin(actor.role)) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }
}

/**
 * Profile activity is actor-only self history for active staff.
 * EXTERNAL_USER has no audit access (ADR-028). Exempt from license gating (M2).
 */
export function canAccessProfileActivity(role: Role): boolean {
  return role !== "EXTERNAL_USER";
}

export function assertProfileActivityAccess(actor: Actor): void {
  if (!canAccessProfileActivity(actor.role)) {
    throw new AuditServiceError("Forbidden", "FORBIDDEN");
  }
}
