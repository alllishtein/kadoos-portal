import type { Prisma, WebsitePostKind, WebsitePublishStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websitePostCreateSchema,
  websitePostPublishSchema,
  websitePostUpdateSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import { notifyWebsiteContentPublished } from "../notify";
import { assertWebsiteCmsAccess } from "../permissions";
import {
  findActivePostById,
  notDeleted,
  postDetailInclude,
  softDeletedSlug,
} from "../repository";
import {
  assertTransitionAllowed,
  isPublishTransition,
  resolvePublishDates,
} from "../workflow";
import { assertPostSlugAvailable } from "./queries";

function slugifyTag(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

async function ensureTags(
  tx: Prisma.TransactionClient,
  titles: string[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const title of titles) {
    const slug = slugifyTag(title) || `tag-${Date.now()}`;
    const tag = await tx.websiteTag.upsert({
      where: { slug },
      create: { slug, title },
      update: { title, deletedAt: null },
      select: { id: true },
    });
    ids.push(tag.id);
  }
  return ids;
}

export { listWebsitePosts, getWebsitePost } from "./queries";

export async function createWebsitePost(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websitePostCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  await assertPostSlugAvailable(data.kind, data.slug);

  const dates = resolvePublishDates({
    status: data.status,
    publishedAt: data.publishedAt,
    scheduledAt: data.scheduledAt,
    expiresAt: data.expiresAt,
  });

  try {
    const post = await prisma.$transaction(async (tx) => {
      const tagIds = await ensureTags(tx, data.tagTitles);
      const created = await tx.websitePost.create({
        data: {
          kind: data.kind,
          slug: data.slug,
          title: data.title,
          summary: data.summary,
          body: data.body,
          status: data.status,
          locale: data.locale,
          translationGroupId: data.translationGroupId ?? null,
          featured: data.featured,
          publishedAt: dates.publishedAt,
          scheduledAt: dates.scheduledAt,
          expiresAt: dates.expiresAt,
          coverLabel: data.coverLabel ?? null,
          coverMediaId: data.coverMediaId ?? null,
          authorId: data.authorId ?? null,
          categoryId: data.categoryId ?? null,
          tags: {
            create: tagIds.map((tagId) => ({ tagId })),
          },
        },
        include: postDetailInclude,
      });

      if (data.relatedSlugs.length > 0) {
        const related = await tx.websitePost.findMany({
          where: {
            kind: data.kind,
            slug: { in: data.relatedSlugs },
            ...notDeleted,
          },
          select: { id: true },
        });
        if (related.length > 0) {
          await tx.websitePostRelation.createMany({
            data: related.map((item) => ({
              fromPostId: created.id,
              toPostId: item.id,
            })),
            skipDuplicates: true,
          });
        }
      }

      await tx.websiteRevision.create({
        data: {
          postId: created.id,
          snapshot: {
            title: created.title,
            slug: created.slug,
            summary: created.summary,
            body: created.body,
            status: created.status,
            locale: created.locale,
          },
          note: "create",
          createdById: actor.id,
        },
      });

      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType:
          data.status === "PUBLISHED" ? "POST_PUBLISHED" : "POST_CREATED",
        entityType: "WebsitePost",
        entityId: created.id,
        actorId: actor.id,
        metadata: {
          kind: created.kind,
          slug: created.slug,
          status: created.status,
        },
      });

      return tx.websitePost.findUniqueOrThrow({
        where: { id: created.id },
        include: postDetailInclude,
      });
    });

    if (post.status === "PUBLISHED") {
      notifyWebsiteContentPublished(
        {
          id: post.id,
          kind: post.kind,
          slug: post.slug,
          title: post.title,
        },
        actor,
      );
    }

    return post;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      throw new WebsiteServiceError("Slug already exists", "CONFLICT");
    }
    throw error;
  }
}

export async function updateWebsitePost(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websitePostUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const existing = await findActivePostById(prisma, data.id);
  if (!existing) {
    throw new WebsiteServiceError("Post not found", "NOT_FOUND");
  }

  if (data.slug !== undefined && data.slug !== existing.slug) {
    await assertPostSlugAvailable(
      data.kind ?? existing.kind,
      data.slug,
      data.id,
    );
  }

  const nextStatus = data.status ?? existing.status;
  assertTransitionAllowed(existing.status, nextStatus);
  const dates = resolvePublishDates({
    status: nextStatus,
    publishedAt:
      data.publishedAt === undefined ? existing.publishedAt : data.publishedAt,
    scheduledAt:
      data.scheduledAt === undefined ? existing.scheduledAt : data.scheduledAt,
    expiresAt:
      data.expiresAt === undefined ? existing.expiresAt : data.expiresAt,
  });

  const post = await prisma.$transaction(async (tx) => {
    if (data.tagTitles) {
      const tagIds = await ensureTags(tx, data.tagTitles);
      await tx.websitePostTag.deleteMany({ where: { postId: data.id } });
      await tx.websitePostTag.createMany({
        data: tagIds.map((tagId) => ({ postId: data.id, tagId })),
      });
    }

    if (data.relatedSlugs) {
      await tx.websitePostRelation.deleteMany({ where: { fromPostId: data.id } });
      const related = await tx.websitePost.findMany({
        where: {
          kind: data.kind ?? existing.kind,
          slug: { in: data.relatedSlugs },
          ...notDeleted,
          NOT: { id: data.id },
        },
        select: { id: true },
      });
      if (related.length > 0) {
        await tx.websitePostRelation.createMany({
          data: related.map((item) => ({
            fromPostId: data.id,
            toPostId: item.id,
          })),
          skipDuplicates: true,
        });
      }
    }

    const updated = await tx.websitePost.update({
      where: { id: data.id },
      data: {
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.body !== undefined ? { body: data.body } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.locale !== undefined ? { locale: data.locale } : {}),
        ...(data.translationGroupId !== undefined
          ? { translationGroupId: data.translationGroupId }
          : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.coverLabel !== undefined ? { coverLabel: data.coverLabel } : {}),
        ...(data.coverMediaId !== undefined
          ? { coverMediaId: data.coverMediaId }
          : {}),
        ...(data.authorId !== undefined ? { authorId: data.authorId } : {}),
        ...(data.categoryId !== undefined
          ? { categoryId: data.categoryId }
          : {}),
        publishedAt: dates.publishedAt,
        scheduledAt: dates.scheduledAt,
        expiresAt: dates.expiresAt,
      },
      include: postDetailInclude,
    });

    await tx.websiteRevision.create({
      data: {
        postId: updated.id,
        snapshot: {
          title: updated.title,
          slug: updated.slug,
          summary: updated.summary,
          body: updated.body,
          status: updated.status,
          locale: updated.locale,
          expiresAt: updated.expiresAt,
        },
        note: "update",
        createdById: actor.id,
      },
    });

    const published = isPublishTransition(existing.status, updated.status);
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: published ? "POST_PUBLISHED" : "POST_UPDATED",
      entityType: "WebsitePost",
      entityId: updated.id,
      actorId: actor.id,
      metadata: {
        kind: updated.kind,
        slug: updated.slug,
        status: updated.status,
      },
    });

    return updated;
  });

  if (isPublishTransition(existing.status, post.status)) {
    notifyWebsiteContentPublished(
      {
        id: post.id,
        kind: post.kind,
        slug: post.slug,
        title: post.title,
      },
      actor,
    );
  }

  return post;
}

/** Explicit publish / unpublish / schedule / archive transition. */
export async function transitionWebsitePost(
  actor: Actor,
  raw: unknown,
) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websitePostPublishSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  return updateWebsitePost(actor, {
    id: data.id,
    status: data.status,
    publishedAt: data.publishedAt,
    scheduledAt: data.scheduledAt,
  });
}

export async function publishWebsitePost(
  actor: Actor,
  id: string,
  publishedAt?: Date | null,
) {
  return transitionWebsitePost(actor, {
    id,
    status: "PUBLISHED" satisfies WebsitePublishStatus,
    publishedAt: publishedAt ?? new Date(),
  });
}

export async function softDeleteWebsitePost(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await findActivePostById(prisma, id);
  if (!existing) {
    throw new WebsiteServiceError("Post not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websitePost.update({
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
      eventType: "POST_DELETED",
      entityType: "WebsitePost",
      entityId: id,
      actorId: actor.id,
      metadata: { kind: existing.kind, slug: existing.slug },
    });
    return { id };
  });
}

/** @deprecated Use softDeleteWebsitePost — hard delete removed in Sprint 7. */
export async function deleteWebsitePost(actor: Actor, id: string) {
  return softDeleteWebsitePost(actor, id);
}

export type { WebsitePostKind };
