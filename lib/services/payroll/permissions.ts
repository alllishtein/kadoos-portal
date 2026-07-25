import { LicensedModule, type Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { PayrollServiceError } from "./errors";

async function assertPayrollLicensed() {
  await assertModuleLicensed(LicensedModule.PAYROLL);
}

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

export async function assertPayrollAccess(actor: Actor) {
  await assertPayrollLicensed();
  if (!canAccessPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayrollReportAccess(actor: Actor) {
  await assertPayrollLicensed();
  if (!canAccessPayrollReports(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayrollExportAccess(actor: Actor) {
  await assertPayrollLicensed();
  if (!canExportPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageEmployees(actor: Actor) {
  await assertPayrollLicensed();
  if (!canManageEmployees(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageCompensation(actor: Actor) {
  await assertPayrollLicensed();
  if (!canManageCompensation(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManageAdvances(actor: Actor) {
  await assertPayrollLicensed();
  if (!canManageAdvances(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertManagePeriods(actor: Actor) {
  await assertPayrollLicensed();
  if (!canManagePeriods(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertGeneratePayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canGeneratePayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertAdjustPayrollRun(actor: Actor) {
  await assertPayrollLicensed();
  if (!canAdjustPayrollRun(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertSubmitPayrollForReview(actor: Actor) {
  await assertPayrollLicensed();
  if (!canSubmitPayrollForReview(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertApprovePayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canApprovePayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertRejectPayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canRejectPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertLockPayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canLockPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertVoidPayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canVoidPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReopenPayroll(actor: Actor) {
  await assertPayrollLicensed();
  if (!canReopenPayroll(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function assertPayPayrollRun(actor: Actor) {
  await assertPayrollLicensed();
  if (!canPayPayrollRun(actor.role)) {
    throw new PayrollServiceError("Forbidden", "FORBIDDEN");
  }
}
