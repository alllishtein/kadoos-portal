import type { Role } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
} from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { FinancialServiceError } from "./errors";

/** @deprecated Prefer async hasFinanceAccess(actor) — kept for sync call sites during M2. */
export function canAccessFinance(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "ACCOUNTANT" ||
    role === "FINANCE_MANAGER"
  );
}

/** @deprecated Prefer async hasFinanceReportsAccess(actor). */
export function canAccessFinancialReports(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** @deprecated Prefer async hasFinanceExportAccess(actor). */
export function canExportFinance(role: Role): boolean {
  return canAccessFinance(role);
}

export async function hasFinanceAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, ["finance.read", "finance.write"]);
}

export async function hasFinanceReportsAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, ["finance.export", "finance.read"]);
}

export async function hasFinanceExportAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "finance.export");
}

export async function assertFinanceAccess(actor: Actor) {
  if (!(await hasFinanceAccess(actor))) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReportsAccess(actor: Actor) {
  if (!(await hasFinanceReportsAccess(actor))) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertFinanceExportAccess(actor: Actor) {
  if (!(await hasFinanceExportAccess(actor))) {
    throw new FinancialServiceError("Forbidden", "FORBIDDEN");
  }
}
