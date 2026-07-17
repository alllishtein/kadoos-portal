import type { PayrollRunStatus, Role } from "@prisma/client";

import { PayrollServiceError } from "../errors";

/**
 * Single source of truth for PayrollRun status transitions (P3 approval workflow).
 * Used by services (authoritative) and UI (button enablement only).
 *
 * Lifecycle:
 *   DRAFT ⇄ GENERATED → IN_REVIEW → APPROVED → LOCKED → VOIDED
 *   IN_REVIEW → GENERATED (reject, sets rejectionReason)
 *   LOCKED → APPROVED (reopen, SUPER_ADMIN only)
 *   VOIDED is terminal.
 */
export const PAYROLL_RUN_STATUS_TRANSITIONS: Record<
  PayrollRunStatus,
  PayrollRunStatus[]
> = {
  DRAFT: ["GENERATED"],
  GENERATED: ["DRAFT", "IN_REVIEW"],
  IN_REVIEW: ["APPROVED", "GENERATED"],
  APPROVED: ["LOCKED"],
  LOCKED: ["VOIDED", "APPROVED"],
  VOIDED: [],
};

/** Statuses whose PayrollLines / items must not change. */
const IMMUTABLE_LINE_STATUSES: ReadonlySet<PayrollRunStatus> = new Set([
  "IN_REVIEW",
  "APPROVED",
  "LOCKED",
  "VOIDED",
]);

export function nextPayrollRunStatuses(
  status: PayrollRunStatus,
): PayrollRunStatus[] {
  return PAYROLL_RUN_STATUS_TRANSITIONS[status];
}

export function isPayrollRunTerminal(status: PayrollRunStatus): boolean {
  return PAYROLL_RUN_STATUS_TRANSITIONS[status].length === 0;
}

/** Lines/items are frozen once a run enters review or later. */
export function isPayrollRunLineImmutable(status: PayrollRunStatus): boolean {
  return IMMUTABLE_LINE_STATUSES.has(status);
}

/** Generic transition guard — throws on illegal moves. */
export function assertPayrollRunTransition(
  from: PayrollRunStatus,
  to: PayrollRunStatus,
) {
  if (from === to) {
    throw new PayrollServiceError("Status unchanged", "VALIDATION");
  }
  if (!PAYROLL_RUN_STATUS_TRANSITIONS[from].includes(to)) {
    throw new PayrollServiceError(
      `Invalid transition ${from} → ${to}`,
      "CONFLICT",
    );
  }
}

// ─── Role-aware action guards ────────────────────────────────────────────────
// Approval separation of duties:
//   HR prepares & submits; Finance approves/locks/voids; SUPER_ADMIN reopens.

function isAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

function isHrPath(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "HR_MANAGER";
}

function isFinancePath(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "FINANCE_MANAGER";
}

/** HR + admin submit a GENERATED run for review. */
export function canSubmitForReview(
  role: Role,
  status: PayrollRunStatus,
): boolean {
  return isHrPath(role) && status === "GENERATED";
}

/** Finance + admin approve a run under review. */
export function canApprove(role: Role, status: PayrollRunStatus): boolean {
  return isFinancePath(role) && status === "IN_REVIEW";
}

/** Finance + admin reject a run under review (returns to GENERATED). */
export function canReject(role: Role, status: PayrollRunStatus): boolean {
  return isFinancePath(role) && status === "IN_REVIEW";
}

/** Finance + admin lock an approved run. */
export function canLock(role: Role, status: PayrollRunStatus): boolean {
  return isFinancePath(role) && status === "APPROVED";
}

/** Finance + admin void a locked run (terminal). */
export function canVoid(role: Role, status: PayrollRunStatus): boolean {
  return isFinancePath(role) && status === "LOCKED";
}

/** SUPER_ADMIN only reopens a locked run back to APPROVED. */
export function canReopen(role: Role, status: PayrollRunStatus): boolean {
  return isAdmin(role) && status === "LOCKED";
}
