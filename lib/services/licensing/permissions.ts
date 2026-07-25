import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";

import { LicenseServiceError } from "./errors";

export function canApplyLicense(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function assertCanApplyLicense(actor: Actor) {
  if (!canApplyLicense(actor.role)) {
    throw new LicenseServiceError("Forbidden", "FORBIDDEN");
  }
}
