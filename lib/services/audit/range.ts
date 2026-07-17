import { AuditServiceError } from "./permissions";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_AUDIT_INTERACTIVE_DAYS = 366;

export function parseAuditDay(value: string, endOfDay: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const suffix = endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z";
  const date = new Date(`${value}${suffix}`);
  if (Number.isNaN(date.getTime()) || formatAuditDay(date) !== value) {
    return null;
  }
  return date;
}

export function formatAuditDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Resolve an interactive UTC date window.
 * @param defaultDays Inclusive span ending at `to` when neither bound is supplied
 *   (30 ⇒ last 30 calendar days including today; 90 ⇒ last 90 days).
 */
export function resolveAuditDateRange(
  fromValue: string | undefined,
  toValue: string | undefined,
  defaultDays: number,
  maxDays: number = MAX_AUDIT_INTERACTIVE_DAYS,
): { from: Date; to: Date } {
  const span = Math.max(1, defaultDays) - 1;
  const now = new Date();
  const defaultTo = new Date(now);
  defaultTo.setUTCHours(23, 59, 59, 999);

  const defaultFrom = new Date(defaultTo);
  defaultFrom.setUTCDate(defaultFrom.getUTCDate() - span);
  defaultFrom.setUTCHours(0, 0, 0, 0);

  const to = toValue ? parseAuditDay(toValue, true) : defaultTo;
  if (!to) {
    throw new AuditServiceError("Invalid to date", "VALIDATION");
  }

  const from = fromValue
    ? parseAuditDay(fromValue, false)
    : toValue
      ? (() => {
          const value = new Date(to);
          value.setUTCDate(value.getUTCDate() - span);
          value.setUTCHours(0, 0, 0, 0);
          return value;
        })()
      : defaultFrom;

  if (!from) {
    throw new AuditServiceError("Invalid from date", "VALIDATION");
  }
  if (from.getTime() > to.getTime()) {
    throw new AuditServiceError("Invalid date range", "VALIDATION");
  }
  if (to.getTime() - from.getTime() >= maxDays * DAY_MS) {
    throw new AuditServiceError("Date range too large", "VALIDATION");
  }

  return { from, to };
}
