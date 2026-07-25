import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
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

export async function assertFinanceAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.FINANCE);
  if (!canAccessFinance(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReportsAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.FINANCE);
  if (!canAccessFinancialReports(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertFinanceExportAccess(actor: Actor) {
  await assertModuleLicensed(LicensedModule.FINANCE);
  if (!canExportFinance(actor.role)) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}
