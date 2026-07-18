/**
 * Website Campaigns — UTM attribution within Website BC (Sprint 13).
 */

import type { WebsiteCampaignStatus } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";

import { WebsiteServiceError } from "./errors";
import { assertWebsiteCmsAccess } from "./permissions";
import { notDeleted, softDeletedSlug } from "./repository";

export const websiteCampaignStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "PAUSED",
  "ARCHIVED",
]);

export const websiteCampaignUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  status: websiteCampaignStatusSchema.default("DRAFT"),
  utmSource: z.string().trim().max(120).optional().nullable(),
  utmMedium: z.string().trim().max(120).optional().nullable(),
  utmCampaign: z.string().trim().max(120).optional().nullable(),
  utmTerm: z.string().trim().max(120).optional().nullable(),
  utmContent: z.string().trim().max(120).optional().nullable(),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
});

export function buildCampaignUrl(
  origin: string,
  landingSlug: string | null,
  campaign: {
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    utmTerm?: string | null;
    utmContent?: string | null;
  },
) {
  const path = landingSlug ? `/lp/${landingSlug}` : "/";
  const url = new URL(path, origin.endsWith("/") ? origin : `${origin}/`);
  if (campaign.utmSource) url.searchParams.set("utm_source", campaign.utmSource);
  if (campaign.utmMedium) url.searchParams.set("utm_medium", campaign.utmMedium);
  if (campaign.utmCampaign)
    url.searchParams.set("utm_campaign", campaign.utmCampaign);
  if (campaign.utmTerm) url.searchParams.set("utm_term", campaign.utmTerm);
  if (campaign.utmContent)
    url.searchParams.set("utm_content", campaign.utmContent);
  return url.toString();
}

export async function listWebsiteCampaigns(
  actor: Actor,
  input?: { status?: WebsiteCampaignStatus; includeDeleted?: boolean },
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteCampaign.findMany({
    where: {
      ...(input?.includeDeleted ? {} : notDeleted),
      ...(input?.status ? { status: input.status } : {}),
    },
    include: {
      _count: { select: { leads: true, pages: true } },
      pages: {
        where: notDeleted,
        select: { id: true, slug: true, title: true, pageKind: true },
        take: 5,
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function upsertWebsiteCampaign(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteCampaignUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const campaign = data.id
      ? await tx.websiteCampaign.update({
          where: { id: data.id },
          data: {
            slug: data.slug,
            title: data.title,
            description: data.description ?? null,
            status: data.status,
            utmSource: data.utmSource ?? null,
            utmMedium: data.utmMedium ?? null,
            utmCampaign: data.utmCampaign ?? null,
            utmTerm: data.utmTerm ?? null,
            utmContent: data.utmContent ?? null,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
            deletedAt: null,
          },
        })
      : await tx.websiteCampaign.upsert({
          where: { slug: data.slug },
          create: {
            slug: data.slug,
            title: data.title,
            description: data.description ?? null,
            status: data.status,
            utmSource: data.utmSource ?? null,
            utmMedium: data.utmMedium ?? null,
            utmCampaign: data.utmCampaign ?? null,
            utmTerm: data.utmTerm ?? null,
            utmContent: data.utmContent ?? null,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
          },
          update: {
            title: data.title,
            description: data.description ?? null,
            status: data.status,
            utmSource: data.utmSource ?? null,
            utmMedium: data.utmMedium ?? null,
            utmCampaign: data.utmCampaign ?? null,
            utmTerm: data.utmTerm ?? null,
            utmContent: data.utmContent ?? null,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
            deletedAt: null,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "CAMPAIGN_UPSERTED",
      entityType: "WebsiteCampaign",
      entityId: campaign.id,
      actorId: actor.id,
      metadata: { slug: campaign.slug, status: campaign.status },
    });

    return campaign;
  });
}

export async function softDeleteWebsiteCampaign(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websiteCampaign.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Campaign not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteCampaign.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        slug: softDeletedSlug(existing.slug, id),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "CAMPAIGN_DELETED",
      entityType: "WebsiteCampaign",
      entityId: id,
      actorId: actor.id,
    });
    return { id };
  });
}

export async function getWebsiteCampaignStats(actor: Actor, campaignId: string) {
  await assertWebsiteCmsAccess(actor);
  const campaign = await prisma.websiteCampaign.findFirst({
    where: { id: campaignId, ...notDeleted },
  });
  if (!campaign) {
    throw new WebsiteServiceError("Campaign not found", "NOT_FOUND");
  }

  const [leadTotal, leadsByStatus, ctaClicks, pageViews] = await Promise.all([
    prisma.websiteLead.count({
      where: { campaignId, deletedAt: null },
    }),
    prisma.websiteLead.groupBy({
      by: ["status"],
      where: { campaignId, deletedAt: null },
      _count: { _all: true },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: {
        eventType: "cta_click",
        occurredAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
        OR: [
          { label: campaign.slug },
          ...(campaign.utmCampaign
            ? [{ label: campaign.utmCampaign }]
            : []),
        ],
      },
    }),
    prisma.websiteAnalyticsEvent.count({
      where: {
        eventType: "page_view",
        occurredAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
        OR: [
          { path: { startsWith: "/lp/" } },
          { label: campaign.slug },
        ],
      },
    }),
  ]);

  return {
    campaign,
    leadTotal,
    leadsByStatus: Object.fromEntries(
      leadsByStatus.map((row) => [row.status, row._count._all]),
    ),
    ctaClicks,
    pageViews,
  };
}

export async function resolveCampaignByUtm(params: {
  utmCampaign?: string | null;
  utmSource?: string | null;
}): Promise<{ id: string; slug: string } | null> {
  if (!params.utmCampaign && !params.utmSource) return null;
  const campaign = await prisma.websiteCampaign.findFirst({
    where: {
      ...notDeleted,
      status: { in: ["ACTIVE", "PAUSED"] },
      OR: [
        ...(params.utmCampaign
          ? [{ utmCampaign: params.utmCampaign }, { slug: params.utmCampaign }]
          : []),
        ...(params.utmSource ? [{ utmSource: params.utmSource }] : []),
      ],
    },
    select: { id: true, slug: true },
    orderBy: { updatedAt: "desc" },
  });
  return campaign;
}

/** Extract UTM bag from request-like payload / URL search params. */
export function extractUtmMetadata(
  input: Record<string, unknown> | URLSearchParams,
): Record<string, string> {
  const get = (key: string) => {
    if (input instanceof URLSearchParams) {
      return input.get(key)?.trim() || "";
    }
    const value = input[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const out: Record<string, string> = {};
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ]) {
    const value = get(key);
    if (value) out[key] = value;
  }
  return out;
}
