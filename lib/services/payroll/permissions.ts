import type { Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "./errors";

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canAccessPayroll(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER" ||
    role === "ACCOUNTANT"
  );
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canManageEmployees(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canManageCompensation(role: Role): boolean {
  return canManageEmployees(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canManageAdvances(role: Role): boolean {
  return canAccessPayroll(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canManagePeriods(role: Role): boolean {
  return canAccessPayroll(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canGeneratePayroll(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canAdjustPayrollRun(role: Role): boolean {
  return canGeneratePayroll(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canSubmitPayrollForReview(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canApprovePayroll(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canRejectPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canLockPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canVoidPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** @deprecated Prefer role === SUPER_ADMIN (reopen stays enum-gated). */
export function canReopenPayroll(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canPayPayrollRun(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** @deprecated Prefer async hasPayrollAdminAccess(actor). */
export function canAccessPayrollReports(role: Role): boolean {
  return canAccessPayroll(role);
}

/** @deprecated Prefer async hasPayrollExportAccess(actor). */
export function canExportPayroll(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER"
  );
}

export async function hasPayrollAdminAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "payroll.admin");
}

/** Bulk salary exports exclude ACCOUNTANT by P5 locked decision. */
export async function hasPayrollExportAccess(actor: Actor): Promise<boolean> {
  if (actor.role === "ACCOUNTANT") return false;
  return hasPermission(actor, "payroll.admin");
}

export async function assertPayrollAccess(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayrollReportAccess(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayrollExportAccess(actor: Actor) {
  if (!(await hasPayrollExportAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageEmployees(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageCompensation(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageAdvances(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManagePeriods(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertGeneratePayroll(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertAdjustPayrollRun(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertSubmitPayrollForReview(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertApprovePayroll(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertRejectPayroll(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertLockPayroll(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertVoidPayroll(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReopenPayroll(actor: Actor) {
  if (actor.role !== "SUPER_ADMIN") {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayPayrollRun(actor: Actor) {
  if (!(await hasPayrollAdminAccess(actor))) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}
