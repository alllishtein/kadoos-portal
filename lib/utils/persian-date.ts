const partsFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const displayFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "UTC",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export type PersianDateParts = {
  year: number;
  month: number;
  day: number;
};

export function getPersianDateParts(date: Date): PersianDateParts {
  const values = Object.fromEntries(
    partsFormatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );
  return {
    year: values.year,
    month: values.month,
    day: values.day,
  };
}

export function formatPersianDate(date: Date | string): string {
  return displayFormatter.format(new Date(date));
}

const monthBoundsCache = new Map<string, { from: Date; to: Date }>();

/**
 * Finds UTC bounds for a Persian calendar month without adding a calendar
 * dependency. Intl remains the conversion source of truth.
 */
export function getPersianMonthBounds(
  year: number,
  month: number,
): { from: Date; to: Date } {
  const key = `${year}-${month}`;
  const cached = monthBoundsCache.get(key);
  if (cached) return { from: new Date(cached.from), to: new Date(cached.to) };

  const searchFrom = new Date(Date.UTC(year + 620, 11, 1));
  let first: Date | null = null;
  let next: Date | null = null;

  for (let offset = 0; offset < 500; offset += 1) {
    const candidate = new Date(searchFrom);
    candidate.setUTCDate(candidate.getUTCDate() + offset);
    const parts = getPersianDateParts(candidate);
    if (!first && parts.year === year && parts.month === month && parts.day === 1) {
      first = candidate;
      continue;
    }
    if (
      first &&
      parts.day === 1 &&
      (parts.year !== year || parts.month !== month)
    ) {
      next = candidate;
      break;
    }
  }

  if (!first || !next) {
    throw new RangeError("Invalid Persian calendar month");
  }

  const to = new Date(next.getTime() - 1);
  monthBoundsCache.set(key, { from: first, to });
  return { from: new Date(first), to: new Date(to) };
}

export function shiftPersianMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const absolute = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(absolute / 12),
    month: (absolute % 12 + 12) % 12 + 1,
  };
}
