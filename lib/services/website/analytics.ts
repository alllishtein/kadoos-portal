/**
 * First-party website analytics — page views, CTAs, funnel, search.
 */

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { z } from "zod";

import { WebsiteServiceError } from "./errors";
import { assertWebsiteCmsAccess } from "./permissions";
import { assertAnalyticsRateLimit } from "./public-security";

export const websiteAnalyticsCollectSchema = z.object({
  eventType: z.enum([
    "page_view",
    "cta_click",
    "form_submit",
    "search",
    "funnel_step",
    "newsletter_subscribe",
    "download",
  ]),
  path: z.string().trim().max(500).optional().nullable(),
  label: z.string().trim().max(200).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
  sessionHash: z.string().trim().max(128).optional().nullable(),
  userId: z.string().cuid().optional().nullable(),
});

export async function recordWebsiteAnalyticsEvent(input: {
  eventType: string;
  path?: string | null;
  label?: string | null;
  metadata?: Record<string, unknown> | null;
  sessionHash?: string | null;
  ipHash?: string | null;
}) {
  if (input.ipHash) {
    await assertAnalyticsRateLimit(input.ipHash);
  }

  return prisma.websiteAnalyticsEvent.create({
    data: {
      eventType: input.eventType,
      path: input.path ?? null,
      label: input.label ?? null,
      metadata: (input.metadata ?? null) as Prisma.InputJsonValue,
      sessionHash: input.sessionHash ?? null,
      ipHash: input.ipHash ?? null,
    },
  });
}

export async function collectPublicAnalyticsEvent(
  raw: unknown,
  ipHash: string,
) {
  const parsed = websiteAnalyticsCollectSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const { userId, ...rest } = parsed.data;
  const metadata = {
    ...(rest.metadata ?? {}),
    ...(userId ? { userId } : {}),
  };
  return recordWebsiteAnalyticsEvent({
    ...rest,
    metadata,
    ipHash,
  });
}

export async function getWebsiteAnalyticsDashboard(
  actor: Actor,
  days = 30,
) {
  await assertWebsiteCmsAccess(actor);
  const since = new Date(Date.now() - Math.max(1, days) * 24 * 60 * 60 * 1000);

  const [
    pageViews,
    ctaClicks,
    formSubmits,
    searches,
    funnelSteps,
    newsletterSubs,
    downloads,
    topPaths,
    topCtas,
    topSearches,
    recent,
    submissionsTotal,
    subscribersActive,
    leadsTotal,
    leadsByStatus,
  ] = await Promise.all([
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "page_view", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "cta_click", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "form_submit", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "search", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "funnel_step", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "newsletter_subscribe", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: { eventType: "download", occurredAt: { gte: since } },
    }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["path"],
      where: {
        eventType: "page_view",
        occurredAt: { gte: since },
        path: { not: null },
      },
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["label"],
      where: {
        eventType: "cta_click",
        occurredAt: { gte: since },
        label: { not: null },
      },
      _count: { _all: true },
      orderBy: { _count: { label: "desc" } },
      take: 10,
    }),
    prisma.websiteAnalyticsEvent.groupBy({
      by: ["label"],
      where: {
        eventType: "search",
        occurredAt: { gte: since },
        label: { not: null },
      },
      _count: { _all: true },
      orderBy: { _count: { label: "desc" } },
      take: 10,
    }),
    prisma.websiteAnalyticsEvent.findMany({
      where: { occurredAt: { gte: since } },
      orderBy: { occurredAt: "desc" },
      take: 25,
      select: {
        id: true,
        eventType: true,
        path: true,
        label: true,
        occurredAt: true,
      },
    }),
    prisma.websiteFormSubmission.count({
      where: { deletedAt: null, createdAt: { gte: since } },
    }),
    prisma.websiteNewsletterSubscriber.count({
      where: { deletedAt: null, isActive: true },
    }),
    prisma.websiteLead.count({
      where: { deletedAt: null, createdAt: { gte: since } },
    }),
    prisma.websiteLead.groupBy({
      by: ["status"],
      where: { deletedAt: null, createdAt: { gte: since } },
      _count: { _all: true },
    }),
  ]);

  const subscribersGrowth = await prisma.websiteNewsletterSubscriber.count({
    where: { deletedAt: null, createdAt: { gte: since } },
  });

  const engagementScore =
    pageViews > 0
      ? Math.min(
          100,
          Math.round(
            ((ctaClicks * 2 + formSubmits * 3 + searches + downloads * 2) /
              pageViews) *
              100,
          ),
        )
      : 0;

  const bounceProxy =
    pageViews > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (1 - (ctaClicks + formSubmits + searches) / pageViews) * 100,
            ),
          ),
        )
      : 0;

  return {
    days,
    since: since.toISOString(),
    totals: {
      pageViews,
      ctaClicks,
      formSubmits,
      searches,
      funnelSteps,
      newsletterSubs,
      downloads,
      submissionsTotal,
      subscribersActive,
      subscribersGrowth,
      leadsTotal,
    },
    widgets: {
      engagementScore,
      bounceProxy,
      searchToViewRate: pageViews > 0 ? searches / pageViews : 0,
      downloadRate: pageViews > 0 ? downloads / pageViews : 0,
      newsletterGrowthRate:
        subscribersActive > 0 ? subscribersGrowth / subscribersActive : 0,
    },
    conversionFunnel: {
      pageViews,
      ctaClicks,
      formSubmits,
      leadsTotal,
      ctaRate: pageViews > 0 ? ctaClicks / pageViews : 0,
      formRate: ctaClicks > 0 ? formSubmits / ctaClicks : 0,
      leadRate: formSubmits > 0 ? leadsTotal / formSubmits : 0,
    },
    leadFunnel: Object.fromEntries(
      leadsByStatus.map((row) => [row.status, row._count._all]),
    ),
    topPaths: topPaths.map((row) => ({
      path: row.path ?? "/",
      views: row._count._all,
    })),
    topCtas: topCtas.map((row) => ({
      label: row.label ?? "—",
      clicks: row._count._all,
    })),
    topSearches: topSearches.map((row) => ({
      query: row.label ?? "—",
      count: row._count._all,
    })),
    recent,
  };
}
