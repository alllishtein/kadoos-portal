import type { TaskRecurrence } from "@prisma/client";

const FRIDAY_UTC = 5;

/**
 * Add whole calendar days on the UTC timeline (DB stores UTC).
 * Jalali is display-only.
 */
export function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Add calendar months on UTC; clamp to last day of the target month. */
export function addUtcMonths(date: Date, months: number): Date {
  const next = new Date(date.getTime());
  const day = next.getUTCDate();
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0),
  ).getUTCDate();
  next.setUTCDate(Math.min(day, lastDay));
  return next;
}

/**
 * Next Iran work-week day (Saturday–Thursday). Friday UTC is skipped.
 */
export function addUtcWeekdays(date: Date, steps = 1): Date {
  let next = new Date(date.getTime());
  for (let i = 0; i < steps; i += 1) {
    next = addUtcDays(next, 1);
    if (next.getUTCDay() === FRIDAY_UTC) {
      next = addUtcDays(next, 1);
    }
  }
  return next;
}

export function isSpawningRecurrence(
  recurrence: TaskRecurrence,
): recurrence is Exclude<TaskRecurrence, "NONE"> {
  return recurrence !== "NONE";
}

export function shiftByRecurrence(date: Date, recurrence: TaskRecurrence): Date {
  switch (recurrence) {
    case "WEEKLY":
      return addUtcDays(date, 7);
    case "MONTHLY":
      return addUtcMonths(date, 1);
    case "WEEKDAYS":
      return addUtcWeekdays(date, 1);
    case "DAILY":
      return addUtcDays(date, 1);
    default:
      return addUtcDays(date, 1);
  }
}

/**
 * Next-occurrence dates for a spawning recurrence:
 * - dueAt set → shift due
 * - dueAt null → stay undated
 * - reminder + due → preserve ms gap
 * - reminder only → shift reminder
 */
export function nextOccurrenceDates(
  source: { dueAt: Date | null; reminderAt: Date | null },
  recurrence: TaskRecurrence,
): { dueAt: Date | null; reminderAt: Date | null } {
  if (!isSpawningRecurrence(recurrence)) {
    return { dueAt: source.dueAt, reminderAt: source.reminderAt };
  }

  const dueAt = source.dueAt ? shiftByRecurrence(source.dueAt, recurrence) : null;

  let reminderAt: Date | null = null;
  if (source.reminderAt && source.dueAt && dueAt) {
    const gapMs = source.reminderAt.getTime() - source.dueAt.getTime();
    reminderAt = new Date(dueAt.getTime() + gapMs);
  } else if (source.reminderAt) {
    reminderAt = shiftByRecurrence(source.reminderAt, recurrence);
  }

  return { dueAt, reminderAt };
}
