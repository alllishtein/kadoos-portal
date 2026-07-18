import type { Prisma, WebsitePostKind, WebsitePublishStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { WebsiteServiceError } from "../errors";
import { notDeleted, postDetailInclude } from "../repository";

export async function listWebsitePosts(
  actor: Actor,
  input: {
    kind: WebsitePostKind;
    page?: number;
    pageSize?: number;
    q?: string;
    status?: WebsitePublishStatus;
    includeDeleted?: boolean;
  },
) {
  await assertWebsiteCmsAccess(actor);
  const page = Math.max(1, input.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, input.pageSize ?? 20));
  const where: Prisma.WebsitePostWhereInput = {
    kind: input.kind,
    ...(input.includeDeleted ? {} : notDeleted),
    ...(input.status ? { status: input.status } : {}),
    ...(input.q
      ? {
          OR: [
            { title: { contains: input.q, mode: "insensitive" } },
            { slug: { contains: input.q, mode: "insensitive" } },
            { summary: { contains: input.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.websitePost.count({ where }),
    prisma.websitePost.findMany({
      where,
      include: postDetailInclude,
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, page, pageSize, items };
}

export async function getWebsitePost(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const post = await prisma.websitePost.findFirst({
    where: { id, ...notDeleted },
    include: postDetailInclude,
  });
  if (!post) {
    throw new WebsiteServiceError("Post not found", "NOT_FOUND");
  }
  return post;
}

export async function assertPostSlugAvailable(
  kind: WebsitePostKind,
  slug: string,
  excludeId?: string,
) {
  const existing = await prisma.websitePost.findFirst({
    where: {
      kind,
      slug,
      ...notDeleted,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
    select: { id: true },
  });
  if (existing) {
    throw new WebsiteServiceError("Slug already exists", "CONFLICT");
  }
}
