import type { Prisma, WebsitePublishStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";

import { WebsiteServiceError } from "../errors";
import { assertWebsiteCmsAccess } from "../permissions";
import { notDeleted, pageDetailInclude, postDetailInclude } from "../repository";
import { getWebsiteRevision } from "./queries";

function asPublishStatus(value: unknown): WebsitePublishStatus | null {
  if (
    value === "DRAFT" ||
    value === "IN_REVIEW" ||
    value === "APPROVED" ||
    value === "SCHEDULED" ||
    value === "PUBLISHED" ||
    value === "ARCHIVED"
  ) {
    return value;
  }
  return null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

/**
 * Restore a lightweight revision snapshot onto its page or post.
 * Creates a new revision noting the restore so history stays append-only.
 */
export async function restoreWebsiteRevision(actor: Actor, revisionId: string) {
  await assertWebsiteCmsAccess(actor);
  const revision = await getWebsiteRevision(actor, revisionId);
  const snapshot =
    revision.snapshot &&
    typeof revision.snapshot === "object" &&
    !Array.isArray(revision.snapshot)
      ? (revision.snapshot as Record<string, unknown>)
      : null;

  if (!snapshot) {
    throw new WebsiteServiceError("Invalid revision snapshot", "VALIDATION");
  }

  if (revision.postId) {
    const post = await prisma.websitePost.findFirst({
      where: { id: revision.postId, ...notDeleted },
    });
    if (!post) {
      throw new WebsiteServiceError("Post not found", "NOT_FOUND");
    }

    const title = asString(snapshot.title) ?? post.title;
    const slug = asString(snapshot.slug) ?? post.slug;
    const summary = asString(snapshot.summary) ?? post.summary;
    const status = asPublishStatus(snapshot.status) ?? post.status;
    const locale = asString(snapshot.locale) ?? post.locale;
    const body =
      snapshot.body !== undefined
        ? (snapshot.body as Prisma.InputJsonValue)
        : (post.body as Prisma.InputJsonValue);

    return prisma.$transaction(async (tx) => {
      const updated = await tx.websitePost.update({
        where: { id: post.id },
        data: { title, slug, summary, body, status, locale },
        include: postDetailInclude,
      });

      await tx.websiteRevision.create({
        data: {
          postId: post.id,
          snapshot: {
            title: updated.title,
            slug: updated.slug,
            summary: updated.summary,
            body: updated.body,
            status: updated.status,
            locale: updated.locale,
          },
          note: `restore:${revision.id}`,
          createdById: actor.id,
        },
      });

      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "REVISION_RESTORED",
        entityType: "WebsitePost",
        entityId: post.id,
        actorId: actor.id,
        metadata: { revisionId: revision.id },
      });

      return updated;
    });
  }

  if (revision.pageId) {
    const page = await prisma.websitePage.findFirst({
      where: { id: revision.pageId, ...notDeleted },
    });
    if (!page) {
      throw new WebsiteServiceError("Page not found", "NOT_FOUND");
    }

    const title = asString(snapshot.title) ?? page.title;
    const slug = asString(snapshot.slug) ?? page.slug;
    const status = asPublishStatus(snapshot.status) ?? page.status;
    const locale = asString(snapshot.locale) ?? page.locale;

    return prisma.$transaction(async (tx) => {
      const updated = await tx.websitePage.update({
        where: { id: page.id },
        data: { title, slug, status, locale },
        include: pageDetailInclude,
      });

      await tx.websiteRevision.create({
        data: {
          pageId: page.id,
          snapshot: {
            slug: updated.slug,
            title: updated.title,
            status: updated.status,
            locale: updated.locale,
          },
          note: `restore:${revision.id}`,
          createdById: actor.id,
        },
      });

      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "REVISION_RESTORED",
        entityType: "WebsitePage",
        entityId: page.id,
        actorId: actor.id,
        metadata: { revisionId: revision.id },
      });

      return updated;
    });
  }

  throw new WebsiteServiceError("Revision has no target", "INVALID_STATE");
}
