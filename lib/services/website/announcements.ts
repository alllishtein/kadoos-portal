/**
 * CMS announcements / sticky banners (Sprint 15).
 */

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { websiteAnnouncementUpsertSchema } from "@/lib/validations/website";

import { WebsiteServiceError } from "./errors";
import { assertWebsiteCapability, assertWebsiteCmsAccess } from "./permissions";
import { notDeleted, softDeletedSlug } from "./repository";

export type PublicAnnouncement = {
  id: string;
  slug: string;
  title: string;
  body: string | null;
  href: string | null;
  ctaLabel: string | null;
  tone: string;
  isSticky: boolean;
};

export async function listActiveAnnouncements(
  locale = "fa",
  now = new Date(),
): Promise<PublicAnnouncement[]> {
  const rows = await prisma.websiteAnnouncement.findMany({
    where: {
      ...notDeleted,
      isActive: true,
      locale,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
      ],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 5,
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    body: row.body,
    href: row.href,
    ctaLabel: row.ctaLabel,
    tone: row.tone,
    isSticky: row.isSticky,
  }));
}

export async function listWebsiteAnnouncements(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteAnnouncement.findMany({
    where: notDeleted,
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });
}

export async function upsertWebsiteAnnouncement(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_SETTINGS");
  const parsed = websiteAnnouncementUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const row = data.id
      ? await tx.websiteAnnouncement.update({
          where: { id: data.id },
          data: {
            slug: data.slug,
            title: data.title,
            body: data.body ?? null,
            href: data.href ?? null,
            ctaLabel: data.ctaLabel ?? null,
            tone: data.tone,
            isSticky: data.isSticky,
            isActive: data.isActive,
            locale: data.locale,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
            sortOrder: data.sortOrder,
            deletedAt: null,
          },
        })
      : await tx.websiteAnnouncement.upsert({
          where: { slug: data.slug },
          create: {
            slug: data.slug,
            title: data.title,
            body: data.body ?? null,
            href: data.href ?? null,
            ctaLabel: data.ctaLabel ?? null,
            tone: data.tone,
            isSticky: data.isSticky,
            isActive: data.isActive,
            locale: data.locale,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
            sortOrder: data.sortOrder,
          },
          update: {
            title: data.title,
            body: data.body ?? null,
            href: data.href ?? null,
            ctaLabel: data.ctaLabel ?? null,
            tone: data.tone,
            isSticky: data.isSticky,
            isActive: data.isActive,
            locale: data.locale,
            startsAt: data.startsAt ?? null,
            endsAt: data.endsAt ?? null,
            sortOrder: data.sortOrder,
            deletedAt: null,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "ANNOUNCEMENT_UPSERTED",
      entityType: "WebsiteSetting",
      entityId: row.id,
      actorId: actor.id,
      metadata: { slug: row.slug, isActive: row.isActive },
    });

    return row;
  });
}

export async function softDeleteWebsiteAnnouncement(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_SETTINGS");
  const existing = await prisma.websiteAnnouncement.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Announcement not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteAnnouncement.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
        slug: softDeletedSlug(existing.slug, id),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "ANNOUNCEMENT_DELETED",
      entityType: "WebsiteSetting",
      entityId: id,
      actorId: actor.id,
      metadata: { slug: existing.slug },
    });
    return { id };
  });
}
