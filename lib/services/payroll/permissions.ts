import type { Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "./errors";

/** HR + finance + admin may enter payroll admin area. */
export function canAccessPayroll(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER" ||
    role === "ACCOUNTANT"
  );
}

export function canManageEmployees(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER"
  );
}

export function canManageCompensation(role: Role): boolean {
  return canManageEmployees(role);
}

export function canManageAdvances(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER" ||
    role === "ACCOUNTANT"
  );
}

export function canManagePeriods(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER" ||
    role === "ACCOUNTANT"
  );
}

/** Create / generate / regenerate / reset — HR + admin only. */
export function canGeneratePayroll(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

/** Manual line adjustments — HR + admin only. */
export function canAdjustPayrollRun(role: Role): boolean {
  return canGeneratePayroll(role);
}

/** Submit for review — HR + admin. */
export function canSubmitPayrollForReview(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

/** Approve — Finance + admin. */
export function canApprovePayroll(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** Reject — Finance + admin. */
export function canRejectPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** Lock — Finance + admin. */
export function canLockPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** Void — Finance + admin. */
export function canVoidPayroll(role: Role): boolean {
  return canApprovePayroll(role);
}

/** Reopen locked run — SUPER_ADMIN only. */
export function canReopenPayroll(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/** Pay locked run (ledger post) — Finance + admin. */
export function canPayPayrollRun(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** Payroll report reads follow the existing payroll admin read matrix. */
export function canAccessPayrollReports(role: Role): boolean {
  return canAccessPayroll(role);
}

/** Bulk salary exports exclude ACCOUNTANT by P5 locked decision. */
export function canExportPayroll(role: Role): boolean {
  return (
    role === "SUPER_ADMIN" ||
    role === "HR_MANAGER" ||
    role === "FINANCE_MANAGER"
  );
}

export function assertPayrollAccess(actor: Actor) {
  if (!canAccessPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertPayrollReportAccess(actor: Actor) {
  if (!canAccessPayrollReports(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertPayrollExportAccess(actor: Actor) {
  if (!canExportPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertManageEmployees(actor: Actor) {
  if (!canManageEmployees(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertManageCompensation(actor: Actor) {
  if (!canManageCompensation(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertManageAdvances(actor: Actor) {
  if (!canManageAdvances(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertManagePeriods(actor: Actor) {
  if (!canManagePeriods(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertGeneratePayroll(actor: Actor) {
  if (!canGeneratePayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertAdjustPayrollRun(actor: Actor) {
  if (!canAdjustPayrollRun(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertSubmitPayrollForReview(actor: Actor) {
  if (!canSubmitPayrollForReview(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertApprovePayroll(actor: Actor) {
  if (!canApprovePayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertRejectPayroll(actor: Actor) {
  if (!canRejectPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertLockPayroll(actor: Actor) {
  if (!canLockPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertVoidPayroll(actor: Actor) {
  if (!canVoidPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertReopenPayroll(actor: Actor) {
  if (!canReopenPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export function assertPayPayrollRun(actor: Actor) {
  if (!canPayPayrollRun(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}
