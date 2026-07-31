export type ForecastBucketId =
  | "overdue"
  | "d0_30"
  | "d31_60"
  | "d61_90";

export type ForecastBucketTotals = {
  id: ForecastBucketId;
  /** Inclusive start offset in calendar days from today (overdue: null). */
  fromDay: number | null;
  /** Inclusive end offset in calendar days from today (overdue: null). */
  toDay: number | null;
  inflow: number;
  outflow: number;
  net: number;
};

const MS_PER_DAY = 86_400_000;

/** Start-of-local-day for bucket math (matches finance counters). */
export function startOfLocalDay(d = new Date()): Date {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  return day;
}

export function emptyBuckets(): Record<ForecastBucketId, ForecastBucketTotals> {
  return {
    overdue: {
      id: "overdue",
      fromDay: null,
      toDay: null,
      inflow: 0,
      outflow: 0,
      net: 0,
    },
    d0_30: {
      id: "d0_30",
      fromDay: 0,
      toDay: 30,
      inflow: 0,
      outflow: 0,
      net: 0,
    },
    d31_60: {
      id: "d31_60",
      fromDay: 31,
      toDay: 60,
      inflow: 0,
      outflow: 0,
      net: 0,
    },
    d61_90: {
      id: "d61_90",
      fromDay: 61,
      toDay: 90,
      inflow: 0,
      outflow: 0,
      net: 0,
    },
  };
}

/**
 * Map an event date into a forecast bucket relative to `today` (start of day).
 * Dates beyond +90 days return null (omitted from v1 buckets).
 */
export function bucketForDate(
  eventDate: Date,
  today: Date,
): ForecastBucketId | null {
  const event = startOfLocalDay(eventDate);
  const base = startOfLocalDay(today);
  const dayDiff = Math.floor((event.getTime() - base.getTime()) / MS_PER_DAY);

  if (dayDiff < 0) return "overdue";
  if (dayDiff <= 30) return "d0_30";
  if (dayDiff <= 60) return "d31_60";
  if (dayDiff <= 90) return "d61_90";
  return null;
}

export function addToBucket(
  buckets: Record<ForecastBucketId, ForecastBucketTotals>,
  id: ForecastBucketId,
  direction: "inflow" | "outflow",
  amount: number,
) {
  const bucket = buckets[id];
  if (direction === "inflow") bucket.inflow += amount;
  else bucket.outflow += amount;
  bucket.net = bucket.inflow - bucket.outflow;
}

export function bucketsToList(
  buckets: Record<ForecastBucketId, ForecastBucketTotals>,
): ForecastBucketTotals[] {
  return [buckets.overdue, buckets.d0_30, buckets.d31_60, buckets.d61_90];
}
