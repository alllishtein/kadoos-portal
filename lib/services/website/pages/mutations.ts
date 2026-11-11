import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { isReservedPageSlug } from "@/lib/website/routes";
import {
  websitePageUpsertSchema,
  websiteSectionUpsertSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import { notifyWebsiteContentPublished } from "../notify";
import { assertWebsiteCmsAccess } from "../permissions";
import {
  notDeleted,
  pageDetailInclude,
  softDeletedSlug,
} from "../repository";
import { isPublishTransition, resolvePublishDates, assertTransitionAllowed } from "../workflow";
import { assertPageSlugAvailable } from "./queries";

export { listWebsitePages, getWebsitePage } from "./queries";

export async function upsertWebsitePage(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websitePageUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const existing = await prisma.websitePage.findFirst({
    where: { slug: data.slug, ...notDeleted },
  });

  if (!existing && data.slug) {
    if (data.pageKind === "SYSTEM" && isReservedPageSlug(data.slug)) {
      throw new WebsiteServiceError("Reserved slug", "CONFLICT");
    }
    await assertPageSlugAvailable(data.slug);
  }

  if (existing) {
    assertTransitionAllowed(existing.status, data.status);
  }

  const dates = resolvePublishDates({
    status: data.status,
    publishedAt: data.publishedAt,
    scheduledAt: data.scheduledAt,
    expiresAt: data.expiresAt,
  });

  const page = await prisma.$transaction(async (tx) => {
    const upserted = await tx.websitePage.upsert({
      where: { slug: data.slug },
      create: {
        slug: data.slug,
        title: data.title,
        pageKind: data.pageKind,
        status: data.status,
        locale: data.locale,
        translationGroupId: data.translationGroupId ?? null,
        sortOrder: data.sortOrder,
        campaignId: data.campaignId ?? null,
        publishedAt: dates.publishedAt,
        scheduledAt: dates.scheduledAt,
        expiresAt: dates.expiresAt,
      },
      update: {
        title: data.title,
        pageKind: data.pageKind,
        status: data.status,
        locale: data.locale,
        translationGroupId: data.translationGroupId ?? null,
        sortOrder: data.sortOrder,
        campaignId: data.campaignId ?? null,
        publishedAt: dates.publishedAt,
        scheduledAt: dates.scheduledAt,
        expiresAt: dates.expiresAt,
        deletedAt: null,
      },
      include: pageDetailInclude,
    });

    await tx.websiteRevision.create({
      data: {
        pageId: upserted.id,
        snapshot: {
          slug: upserted.slug,
          title: upserted.title,
          status: upserted.status,
          locale: upserted.locale,
          expiresAt: upserted.expiresAt,
          translationGroupId: upserted.translationGroupId,
        },
        note: "page-upsert",
        createdById: actor.id,
      },
    });

    const published = existing
      ? isPublishTransition(existing.status, upserted.status)
      : upserted.status === "PUBLISHED";

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: published ? "PAGE_PUBLISHED" : "PAGE_UPSERTED",
      entityType: "WebsitePage",
      entityId: upserted.id,
      actorId: actor.id,
      metadata: { slug: upserted.slug, status: upserted.status },
    });

    return upserted;
  });

  const shouldNotify = existing
    ? isPublishTransition(existing.status, page.status)
    : page.status === "PUBLISHED";
  if (shouldNotify) {
    notifyWebsiteContentPublished(
      {
        id: page.id,
        kind: "PAGE",
        slug: page.slug,
        title: page.title,
      },
      actor,
    );
  }

  return page;
}

export async function upsertWebsiteSection(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteSectionUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const page = await prisma.websitePage.findFirst({
    where: { id: data.pageId, ...notDeleted },
  });
  if (!page) {
    throw new WebsiteServiceError("Page not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    const section = await tx.websiteSection.upsert({
      where: {
        pageId_key: { pageId: data.pageId, key: data.key },
      },
      create: {
        pageId: data.pageId,
        key: data.key,
        title: data.title ?? null,
        sortOrder: data.sortOrder,
        isVisible: data.isVisible,
        data: data.data as Prisma.InputJsonValue,
      },
      update: {
        title: data.title ?? null,
        sortOrder: data.sortOrder,
        isVisible: data.isVisible,
        data: data.data as Prisma.InputJsonValue,
      },
    });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "SECTION_UPSERTED",
      entityType: "WebsitePage",
      entityId: data.pageId,
      actorId: actor.id,
      metadata: { sectionKey: data.key },
    });

    return section;
  });
}

export async function softDeleteWebsitePage(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websitePage.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Page not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websitePage.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED",
        slug: softDeletedSlug(existing.slug, id),
        publishedAt: null,
        scheduledAt: null,
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "PAGE_DELETED",
      entityType: "WebsitePage",
      entityId: id,
      actorId: actor.id,
      metadata: { slug: existing.slug },
    });
    return { id };
  });
}
