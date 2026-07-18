/**
 * Shared Prisma includes / soft-delete helpers for Website CMS.
 */

import type { Prisma } from "@prisma/client";

export type DbClient =
  | Prisma.TransactionClient
  | typeof import("@/lib/db/prisma").prisma;

/** Active (not soft-deleted) filter. */
export const notDeleted = { deletedAt: null } as const;

/** Published and not expired (public visibility). */
export function publishedVisibleWhere(now = new Date()) {
  return {
    status: "PUBLISHED" as const,
    deletedAt: null,
    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
  };
}

/** Free a unique slug after soft delete so it can be reused. */
export function softDeletedSlug(originalSlug: string, id: string): string {
  const prefix = `deleted-${id.slice(0, 8)}-`;
  const maxOriginal = Math.max(1, 120 - prefix.length);
  return `${prefix}${originalSlug.slice(0, maxOriginal)}`;
}

export const postDetailInclude = {
  author: true,
  category: true,
  coverMedia: true,
  seo: true,
  tags: { include: { tag: true } },
  relatedFrom: {
    include: {
      toPost: { select: { id: true, slug: true, title: true, deletedAt: true } },
    },
  },
} satisfies Prisma.WebsitePostInclude;

export const pageDetailInclude = {
  sections: { orderBy: { sortOrder: "asc" as const } },
  seo: true,
} satisfies Prisma.WebsitePageInclude;

export const menuDetailInclude = {
  items: {
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" as const }, { label: "asc" as const }],
  },
} satisfies Prisma.WebsiteMenuInclude;

export const formDetailInclude = {
  submissions: {
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" as const },
    take: 50,
  },
} satisfies Prisma.WebsiteFormInclude;

export async function findActivePostById(db: DbClient, id: string) {
  return db.websitePost.findFirst({
    where: { id, ...notDeleted },
    include: postDetailInclude,
  });
}

export async function findActivePostByKindSlug(
  db: DbClient,
  kind: "BLOG" | "NEWS",
  slug: string,
) {
  return db.websitePost.findFirst({
    where: { kind, slug, ...notDeleted },
    include: postDetailInclude,
  });
}

export async function findActivePageByIdOrSlug(db: DbClient, idOrSlug: string) {
  return db.websitePage.findFirst({
    where: {
      ...notDeleted,
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: pageDetailInclude,
  });
}

export async function findActiveMediaById(db: DbClient, id: string) {
  return db.websiteMedia.findFirst({
    where: { id, ...notDeleted },
  });
}

export async function findActiveFormById(db: DbClient, id: string) {
  return db.websiteForm.findFirst({
    where: { id, ...notDeleted },
    include: formDetailInclude,
  });
}

export async function findActiveFormBySlug(db: DbClient, slug: string) {
  return db.websiteForm.findFirst({
    where: { slug, ...notDeleted },
  });
}
