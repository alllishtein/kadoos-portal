import type { TicketPriority } from "@prisma/client";

/** Fraction of SLA window remaining below which a ticket is at-risk (ADR-044). */
export const SLA_AT_RISK_REMAINING_FRACTION = 0.2;

/**
 * Priority multipliers applied to `Department.defaultSlaHours` (ADR-044).
 * Effective hours = max(1, round(defaultSlaHours × multiplier)).
 */
export const SLA_PRIORITY_MULTIPLIERS: Record<TicketPriority, number> = {
  URGENT: 0.25,
  HIGH: 0.5,
  NORMAL: 1,
  LOW: 1.5,
};

/** Seed defaults when creating demo departments (hours). */
export const SEED_DEPARTMENT_SLA_HOURS: Record<string, number> = {
  general: 168,
  legal: 72,
};
