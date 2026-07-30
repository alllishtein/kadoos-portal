import { z } from "zod";

import { parseDayBound } from "@/lib/utils/parse-day-bound";

import { AnalyticsServiceError } from "./errors";

/** Inclusive calendar-month span cap (aligned with finance report discipline). */
export const ANALYTICS_REPORT_MAX_MONTHS = 36;

export const ANALYTICS_PRESETS = ["today", "7d", "30d", "custom"] as const;
export type AnalyticsPreset = (typeof ANALYTICS_PRESETS)[number];

export type AnalyticsRange = {
  preset: AnalyticsPreset;
  from: Date;
  to: Date;
  /** Daily buckets except `today` (hourly). */
  granularity: "hour" | "day";
};

const querySchema = z.object({
  preset: z.enum(ANALYTICS_PRESETS).optional().default("30d"),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
});

function startOfLocalDay(d: Date) {
  const value = new Date(d);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfLocalDay(d: Date) {
  const value = new Date(d);
  value.setHours(23, 59, 59, 999);
  return value;
}

function monthSpan(from: Date, to: Date): number {
  return (
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth()) +
    1
  );
}

function assertRangeSize(from: Date, to: Date) {
  if (from.getTime() > to.getTime()) {
    throw new AnalyticsServiceError("Invalid date range", "VALIDATION");
  }
  if (monthSpan(from, to) > ANALYTICS_REPORT_MAX_MONTHS) {
    throw new AnalyticsServiceError("Date range too large", "VALIDATION");
  }
}

/**
 * Resolve analytics window from query params.
 * Presets: today | 7d | 30d | custom (requires from/to).
 */
export function parseAnalyticsRange(
  raw: Record<string, string | undefined> | unknown,
  now = new Date(),
): AnalyticsRange {
  const parsed = querySchema.safeParse(raw);
  if (!parsed.success) {
    throw new AnalyticsServiceError("Invalid filters", "VALIDATION");
  }

  const { preset, from: fromRaw, to: toRaw } = parsed.data;

  if (preset === "today") {
    return {
      preset,
      from: startOfLocalDay(now),
      to: endOfLocalDay(now),
      granularity: "hour",
    };
  }

  if (preset === "7d" || preset === "30d") {
    const days = preset === "7d" ? 7 : 30;
    const to = endOfLocalDay(now);
    const from = startOfLocalDay(now);
    from.setDate(from.getDate() - (days - 1));
    return { preset, from, to, granularity: "day" };
  }

  // custom
  if (!fromRaw || !toRaw) {
    throw new AnalyticsServiceError(
      "Custom range requires from and to",
      "VALIDATION",
    );
  }
  const from = parseDayBound(fromRaw, false);
  const to = parseDayBound(toRaw, true);
  if (!from || !to) {
    throw new AnalyticsServiceError("Invalid from/to date", "VALIDATION");
  }
  assertRangeSize(from, to);

  const sameDay =
    startOfLocalDay(from).getTime() === startOfLocalDay(to).getTime();

  return {
    preset: "custom",
    from: startOfLocalDay(from),
    to: endOfLocalDay(to),
    granularity: sameDay ? "hour" : "day",
  };
}
