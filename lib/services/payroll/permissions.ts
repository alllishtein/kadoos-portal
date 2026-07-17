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

export function assertPayrollAccess(actor: Actor) {
  if (!canAccessPayroll(actor.role)) {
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
