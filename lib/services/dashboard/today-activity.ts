import { hasPermission } from "@/lib/auth/permissions/resolve";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { ticketWhereForRole } from "@/lib/services/crm/visibility";
import {
  canAccessWebsiteCmsAsync,
} from "@/lib/services/website/permissions";
import {
  countWebsitePageViewsInRange,
  listWebsitePageViewTimesInRange,
} from "@/lib/services/website/analytics";

import type { ChartReadySeries } from "./charts";
import { hasTicketWidgetAccess } from "./permissions";

export type DashboardTodayActivity = {
  asOf: string;
  dayStart: string;
  dayEnd: string;
  pageViews: number | null;
  signups: number | null;
  ticketsCreated: number | null;
  chart: ChartReadySeries | null;
};

function startOfLocalDay(d = new Date()) {
  const value = new Date(d);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfLocalDay(d = new Date()) {
  const value = new Date(d);
  value.setHours(23, 59, 59, 999);
  return value;
}

function hourBucketIndex(date: Date, dayStart: Date): number {
  return Math.max(
    0,
    Math.min(23, Math.floor((date.getTime() - dayStart.getTime()) / 3_600_000)),
  );
}

function emptyHourCounts(throughHour: number): number[] {
  return Array.from({ length: throughHour + 1 }, () => 0);
}

function hourLabels(throughHour: number): string[] {
  return Array.from({ length: throughHour + 1 }, (_, hour) =>
    `${String(hour).padStart(2, "0")}:00`,
  );
}

export async function hasTodayActivityPageViewsAccess(
  actor: Actor,
): Promise<boolean> {
  return canAccessWebsiteCmsAsync(actor);
}

export async function hasTodayActivitySignupsAccess(
  actor: Actor,
): Promise<boolean> {
  return hasPermission(actor, "users.read");
}

export async function hasTodayActivityTicketsAccess(
  actor: Actor,
): Promise<boolean> {
  return hasTicketWidgetAccess(actor);
}

export async function hasTodayActivityWidgetAccess(
  actor: Actor,
): Promise<boolean> {
  const [pageViews, signups, tickets] = await Promise.all([
    hasTodayActivityPageViewsAccess(actor),
    hasTodayActivitySignupsAccess(actor),
    hasTodayActivityTicketsAccess(actor),
  ]);
  return pageViews || signups || tickets;
}

async function loadHourlyTimestamps(
  canPageViews: boolean,
  canSignups: boolean,
  canTickets: boolean,
  actor: Actor,
  dayStart: Date,
  dayEnd: Date,
  now: Date,
): Promise<ChartReadySeries | null> {
  const throughHour = hourBucketIndex(now, dayStart);
  const labels = hourLabels(throughHour);
  const datasets: ChartReadySeries["datasets"] = [];

  const [pageViewTimes, signupTimes, ticketTimes] = await Promise.all([
    canPageViews
      ? listWebsitePageViewTimesInRange(dayStart, dayEnd)
      : Promise.resolve([] as Array<{ occurredAt: Date }>),
    canSignups
      ? prisma.user.findMany({
          where: { createdAt: { gte: dayStart, lte: dayEnd } },
          select: { createdAt: true },
          orderBy: { createdAt: "asc" },
        })
      : Promise.resolve([] as Array<{ createdAt: Date }>),
    canTickets
      ? (async () => {
          const visibility = await ticketWhereForRole(actor);
          return prisma.ticket.findMany({
            where: {
              AND: [
                visibility,
                { createdAt: { gte: dayStart, lte: dayEnd } },
              ],
            },
            select: { createdAt: true },
            orderBy: { createdAt: "asc" },
          });
        })()
      : Promise.resolve([] as Array<{ createdAt: Date }>),
  ]);

  if (canPageViews) {
    const data = emptyHourCounts(throughHour);
    for (const row of pageViewTimes) {
      const idx = hourBucketIndex(row.occurredAt, dayStart);
      if (idx <= throughHour) data[idx] += 1;
    }
    datasets.push({ id: "pageViews", label: "بازدید وب‌سایت", data });
  }

  if (canSignups) {
    const data = emptyHourCounts(throughHour);
    for (const row of signupTimes) {
      const idx = hourBucketIndex(row.createdAt, dayStart);
      if (idx <= throughHour) data[idx] += 1;
    }
    datasets.push({ id: "signups", label: "ثبت‌نام جدید", data });
  }

  if (canTickets) {
    const data = emptyHourCounts(throughHour);
    for (const row of ticketTimes) {
      const idx = hourBucketIndex(row.createdAt, dayStart);
      if (idx <= throughHour) data[idx] += 1;
    }
    datasets.push({ id: "ticketsCreated", label: "تیکت جدید", data });
  }

  if (datasets.length === 0) return null;

  return {
    id: "today-activity",
    kind: "today_activity",
    labels,
    datasets,
  };
}

/**
 * Role-composed “today” KPIs. Null metrics mean ACL denied — never zero-fill
 * a forbidden series.
 */
export async function getDashboardTodayActivity(
  actor: Actor,
  now = new Date(),
): Promise<DashboardTodayActivity | null> {
  const [canPageViews, canSignups, canTickets] = await Promise.all([
    hasTodayActivityPageViewsAccess(actor),
    hasTodayActivitySignupsAccess(actor),
    hasTodayActivityTicketsAccess(actor),
  ]);

  if (!canPageViews && !canSignups && !canTickets) {
    return null;
  }

  const dayStart = startOfLocalDay(now);
  const dayEnd = endOfLocalDay(now);

  const [pageViews, signups, ticketsCreated, chart] = await Promise.all([
    canPageViews
      ? countWebsitePageViewsInRange(dayStart, dayEnd)
      : Promise.resolve(null),
    canSignups
      ? prisma.user.count({
          where: { createdAt: { gte: dayStart, lte: dayEnd } },
        })
      : Promise.resolve(null),
    canTickets
      ? (async () => {
          const visibility = await ticketWhereForRole(actor);
          return prisma.ticket.count({
            where: {
              AND: [
                visibility,
                { createdAt: { gte: dayStart, lte: dayEnd } },
              ],
            },
          });
        })()
      : Promise.resolve(null),
    loadHourlyTimestamps(
      canPageViews,
      canSignups,
      canTickets,
      actor,
      dayStart,
      dayEnd,
      now,
    ),
  ]);

  return {
    asOf: now.toISOString(),
    dayStart: dayStart.toISOString(),
    dayEnd: dayEnd.toISOString(),
    pageViews,
    signups,
    ticketsCreated,
    chart,
  };
}
