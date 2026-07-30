import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { getPersianDateParts } from "@/lib/utils/persian-date";

import { assertAnalyticsReadAccess } from "./permissions";
import {
  parseAnalyticsRange,
  type AnalyticsPreset,
  type AnalyticsRange,
} from "./range";
import { classifyUserAgent } from "./ua-parse";

export type AnalyticsTrendPoint = {
  label: string;
  pageViews: number;
  signups: number;
  tickets: number;
};

export type AnalyticsBreakdownRow = {
  key: string;
  label: string;
  count: number;
};

export type ErpAnalyticsOverview = {
  range: {
    preset: AnalyticsPreset;
    from: string;
    to: string;
    granularity: AnalyticsRange["granularity"];
  };
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    signups: number;
    ticketsCreated: number;
  };
  trend: AnalyticsTrendPoint[];
  topPages: AnalyticsBreakdownRow[];
  trafficSources: AnalyticsBreakdownRow[];
  devices: AnalyticsBreakdownRow[];
  browsers: AnalyticsBreakdownRow[];
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function hourKey(date: Date): string {
  return `${pad2(date.getHours())}:00`;
}

function jalaliDayLabel(date: Date): string {
  const p = getPersianDateParts(date);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

function buildEmptyTrend(range: AnalyticsRange): Map<string, AnalyticsTrendPoint> {
  const map = new Map<string, AnalyticsTrendPoint>();
  if (range.granularity === "hour") {
    const endHour = Math.min(23, range.to.getHours());
    for (let hour = 0; hour <= endHour; hour += 1) {
      const label = `${pad2(hour)}:00`;
      map.set(label, {
        label,
        pageViews: 0,
        signups: 0,
        tickets: 0,
      });
    }
    return map;
  }

  const cursor = new Date(range.from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(range.to);
  end.setHours(0, 0, 0, 0);
  while (cursor.getTime() <= end.getTime()) {
    const key = dayKey(cursor);
    map.set(key, {
      label: jalaliDayLabel(cursor),
      pageViews: 0,
      signups: 0,
      tickets: 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return map;
}

function bump(
  map: Map<string, AnalyticsTrendPoint>,
  key: string,
  field: "pageViews" | "signups" | "tickets",
) {
  const row = map.get(key);
  if (!row) return;
  row[field] += 1;
}

/**
 * ERP analytics overview for `/admin/analytics` (ADR-043).
 * Option A: `analytics.read` unlocks page views + signups + tickets (org-wide).
 */
export async function getErpAnalyticsOverview(
  actor: Actor,
  rawQuery: Record<string, string | undefined> | unknown,
): Promise<ErpAnalyticsOverview> {
  await assertAnalyticsReadAccess(actor);
  const range = parseAnalyticsRange(rawQuery);
  const { from, to, granularity } = range;

  const pageViewWhere = {
    eventType: "page_view" as const,
    occurredAt: { gte: from, lte: to },
  };

  const [
    pageViews,
    uniqueGroups,
    signups,
    ticketsCreated,
    topPaths,
    trafficGroups,
    pageViewTimes,
    signupTimes,
    ticketTimes,
    userAgents,
  ] = await Promise.all([
    prisma.websiteAnalyticsEvent.count({ where: pageViewWhere }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["visitorHash"],
      where: {
        ...pageViewWhere,
        visitorHash: { not: null },
      },
    }),
    prisma.user.count({
      where: { createdAt: { gte: from, lte: to } },
    }),
    prisma.ticket.count({
      where: { createdAt: { gte: from, lte: to } },
    }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["path"],
      where: { ...pageViewWhere, path: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 20,
    }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["trafficSource"],
      where: pageViewWhere,
      _count: { _all: true },
      orderBy: { _count: { trafficSource: "desc" } },
      take: 20,
    }),
    prisma.websiteAnalyticsEvent.findMany({
      where: pageViewWhere,
      select: { occurredAt: true },
      orderBy: { occurredAt: "asc" },
    }),
    prisma.user.findMany({
      where: { createdAt: { gte: from, lte: to } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.ticket.findMany({
      where: { createdAt: { gte: from, lte: to } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.websiteAnalyticsEvent.findMany({
      where: pageViewWhere,
      select: { userAgent: true },
    }),
  ]);

  const trendMap = buildEmptyTrend(range);
  for (const row of pageViewTimes) {
    const key =
      granularity === "hour" ? hourKey(row.occurredAt) : dayKey(row.occurredAt);
    bump(trendMap, key, "pageViews");
  }
  for (const row of signupTimes) {
    const key =
      granularity === "hour" ? hourKey(row.createdAt) : dayKey(row.createdAt);
    bump(trendMap, key, "signups");
  }
  for (const row of ticketTimes) {
    const key =
      granularity === "hour" ? hourKey(row.createdAt) : dayKey(row.createdAt);
    bump(trendMap, key, "tickets");
  }

  const deviceCounts = new Map<string, number>();
  const browserCounts = new Map<string, number>();
  for (const row of userAgents) {
    const classified = classifyUserAgent(row.userAgent);
    deviceCounts.set(
      classified.deviceType,
      (deviceCounts.get(classified.deviceType) ?? 0) + 1,
    );
    browserCounts.set(
      classified.browser,
      (browserCounts.get(classified.browser) ?? 0) + 1,
    );
  }

  const toBreakdown = (
    entries: Iterable<[string, number]>,
  ): AnalyticsBreakdownRow[] =>
    [...entries]
      .map(([key, count]) => ({ key, label: key, count }))
      .sort((a, b) => b.count - a.count);

  return {
    range: {
      preset: range.preset,
      from: from.toISOString(),
      to: to.toISOString(),
      granularity,
    },
    totals: {
      pageViews,
      uniqueVisitors: uniqueGroups.length,
      signups,
      ticketsCreated,
    },
    trend: [...trendMap.values()],
    topPages: topPaths.map((row) => ({
      key: row.path ?? "/",
      label: row.path ?? "/",
      count: row._count._all,
    })),
    trafficSources: trafficGroups.map((row) => ({
      key: row.trafficSource ?? "unknown",
      label: row.trafficSource ?? "unknown",
      count: row._count._all,
    })),
    devices: toBreakdown(deviceCounts.entries()),
    browsers: toBreakdown(browserCounts.entries()),
  };
}
