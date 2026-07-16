import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { FinancialServiceError } from "./errors";

export function canAccessFinance(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "ACCOUNTANT";
}

export function canAccessFinancialReports(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

export function assertFinanceAccess(actor: Actor) {
  if (!canAccessFinance(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertReportsAccess(actor: Actor) {
  if (!canAccessFinancialReports(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}
