import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { FinancialServiceError } from "./errors";

export function canAccessFinance(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "ACCOUNTANT" ||
    role === "FINANCE_MANAGER"
  );
}

export function canAccessFinancialReports(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** CSV export UI + API — same roles as finance ledger access (P2 M1–M3). */
export function canExportFinance(role: Role): boolean {
  return canAccessFinance(role);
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

export function assertFinanceExportAccess(actor: Actor) {
  if (!canExportFinance(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}
