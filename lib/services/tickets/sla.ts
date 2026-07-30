import type { TicketPriority, TicketStatus } from "@prisma/client";

import {
  SLA_AT_RISK_REMAINING_FRACTION,
  SLA_PRIORITY_MULTIPLIERS,
} from "@/lib/constants/ticket-sla";

export type TicketSlaBucket =
  | "unslad"
  | "on_track"
  | "at_risk"
  | "breached";

export type TicketSlaInput = {
  dueAt: Date | string | null | undefined;
  createdAt: Date | string;
  status: TicketStatus;
};

/**
 * Effective SLA hours from department base × priority multiplier.
 * Returns null when the department has no SLA policy configured.
 */
export function computeSlaHoursApplied(
  defaultSlaHours: number | null | undefined,
  priority: TicketPriority,
): number | null {
  if (defaultSlaHours == null || defaultSlaHours <= 0) return null;
  const multiplier = SLA_PRIORITY_MULTIPLIERS[priority] ?? 1;
  return Math.max(1, Math.round(defaultSlaHours * multiplier));
}

/** dueAt = anchor + slaHoursApplied (hours). */
export function computeDueAtFromSla(
  anchor: Date,
  slaHoursApplied: number,
): Date {
  return new Date(anchor.getTime() + slaHoursApplied * 60 * 60 * 1000);
}

function asDate(value: Date | string): Date {
  return typeof value === "string" ? new Date(value) : value;
}

/**
 * Pure SLA status bucket (ADR-044).
 * - `dueAt == null` → unslad (excluded from SLA KPIs)
 * - CLOSED → unslad for KPI purposes (not counted as at-risk/breached)
 * - now ≥ dueAt → breached
 * - remaining window < 20% → at_risk
 * - else on_track
 */
export function computeTicketSlaBucket(
  ticket: TicketSlaInput,
  now: Date = new Date(),
): TicketSlaBucket {
  if (!ticket.dueAt) return "unslad";
  if (ticket.status === "CLOSED") return "unslad";

  const dueAt = asDate(ticket.dueAt);
  const createdAt = asDate(ticket.createdAt);
  const dueMs = dueAt.getTime();
  const nowMs = now.getTime();

  if (Number.isNaN(dueMs) || Number.isNaN(createdAt.getTime())) {
    return "unslad";
  }

  if (nowMs >= dueMs) return "breached";

  const windowMs = dueMs - createdAt.getTime();
  if (windowMs <= 0) return "breached";

  const remainingMs = dueMs - nowMs;
  const remainingFraction = remainingMs / windowMs;
  if (remainingFraction < SLA_AT_RISK_REMAINING_FRACTION) {
    return "at_risk";
  }

  return "on_track";
}

/** True when dueAt is set and now is past it (call-site compatible helper). */
export function isDueAtBreached(
  dueAt: Date | string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!dueAt) return false;
  const due = asDate(dueAt);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < now.getTime();
}
