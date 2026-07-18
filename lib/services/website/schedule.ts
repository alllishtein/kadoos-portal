/**
 * Scheduled publish + expire processor (Sprint 14).
 * Idempotent; safe to call from admin QA / cron / bootstrap health.
 */

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";

import { notifyWebsiteContentPublished } from "./notify";
import { assertWebsiteCapability, assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";

export type ScheduleProcessResult = {
  publishedPages: number;
  publishedPosts: number;
  expiredPages: number;
  expiredPosts: number;
};

export async function processWebsiteSchedule(
  actor?: Actor,
  now = new Date(),
): Promise<ScheduleProcessResult> {
  if (actor) {
    await assertWebsiteCmsAccess(actor);
    await assertWebsiteCapability(actor, "PUBLISH");
  }

  const result: ScheduleProcessResult = {
    publishedPages: 0,
    publishedPosts: 0,
    expiredPages: 0,
    expiredPosts: 0,
  };

  const duePages = await prisma.websitePage.findMany({
    where: {
      ...notDeleted,
      status: "SCHEDULED",
      scheduledAt: { lte: now },
    },
    select: { id: true, slug: true, title: true },
  });

  for (const page of duePages) {
    await prisma.$transaction(async (tx) => {
      await tx.websitePage.update({
        where: { id: page.id },
        data: {
          status: "PUBLISHED",
          publishedAt: now,
          scheduledAt: null,
        },
      });
      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "PAGE_SCHEDULE_PUBLISHED",
        entityType: "WebsitePage",
        entityId: page.id,
        actorId: actor?.id ?? "system",
        metadata: { slug: page.slug },
      });
    });
    notifyWebsiteContentPublished(
      { id: page.id, kind: "PAGE", slug: page.slug, title: page.title },
      actor ?? { id: "system", role: "SUPER_ADMIN" },
    );
    result.publishedPages += 1;
  }

  const duePosts = await prisma.websitePost.findMany({
    where: {
      ...notDeleted,
      status: "SCHEDULED",
      scheduledAt: { lte: now },
    },
    select: { id: true, slug: true, title: true, kind: true },
  });

  for (const post of duePosts) {
    await prisma.$transaction(async (tx) => {
      await tx.websitePost.update({
        where: { id: post.id },
        data: {
          status: "PUBLISHED",
          publishedAt: now,
          scheduledAt: null,
        },
      });
      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "POST_SCHEDULE_PUBLISHED",
        entityType: "WebsitePost",
        entityId: post.id,
        actorId: actor?.id ?? "system",
        metadata: { slug: post.slug, kind: post.kind },
      });
    });
    notifyWebsiteContentPublished(
      {
        id: post.id,
        kind: post.kind === "NEWS" ? "NEWS" : "BLOG",
        slug: post.slug,
        title: post.title,
      },
      actor ?? { id: "system", role: "SUPER_ADMIN" },
    );
    result.publishedPosts += 1;
  }

  const expiredPages = await prisma.websitePage.updateMany({
    where: {
      ...notDeleted,
      status: "PUBLISHED",
      expiresAt: { lte: now },
    },
    data: { status: "ARCHIVED" },
  });
  result.expiredPages = expiredPages.count;

  const expiredPosts = await prisma.websitePost.updateMany({
    where: {
      ...notDeleted,
      status: "PUBLISHED",
      expiresAt: { lte: now },
    },
    data: { status: "ARCHIVED" },
  });
  result.expiredPosts = expiredPosts.count;

  if (actor && (result.expiredPages > 0 || result.expiredPosts > 0)) {
    await prisma.$transaction(async (tx) => {
      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "CONTENT_EXPIRED",
        entityType: "WebsitePage",
        entityId: "schedule",
        actorId: actor.id,
        metadata: {
          expiredPages: result.expiredPages,
          expiredPosts: result.expiredPosts,
        },
      });
    });
  }

  return result;
}
