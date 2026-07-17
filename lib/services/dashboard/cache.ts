import type { Role } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";

import {
  getPersianDateParts,
  shiftPersianMonth,
} from "@/lib/utils/persian-date";

/** Short TTL only — dashboard composition, not auth or permissions. */
export const DASHBOARD_CACHE_TTL_SECONDS = 45;

export const DASHBOARD_CACHE_TAG = "dashboard";

/**
 * FIELD_INSPECTOR widgets are always user/project-scoped. Never put them in
 * the shared composition cache.
 */
export function shouldBypassDashboardCache(role: Role): boolean {
  return role === "FIELD_INSPECTOR";
}

export function getDashboardCacheMonthKey(now = new Date()): string {
  const parts = getPersianDateParts(now);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}`;
}

export function listRecentPersianMonthKeys(
  count: number,
  now = new Date(),
): Array<{ year: number; month: number; key: string; label: string }> {
  const current = getPersianDateParts(now);
  const months: Array<{
    year: number;
    month: number;
    key: string;
    label: string;
  }> = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const shifted = shiftPersianMonth(current.year, current.month, -offset);
    const key = `${shifted.year}-${String(shifted.month).padStart(2, "0")}`;
    months.push({
      year: shifted.year,
      month: shifted.month,
      key,
      label: key,
    });
  }

  return months;
}

export function revalidateDashboardCache() {
  // Immediate expiry (Next.js 16 requires a profile / expire config).
  revalidateTag(DASHBOARD_CACHE_TAG, { expire: 0 });
  revalidatePath("/dashboard");
}
