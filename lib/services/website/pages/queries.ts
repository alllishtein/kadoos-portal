import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { WebsiteServiceError } from "../errors";
import { notDeleted, pageDetailInclude } from "../repository";

export async function listWebsitePages(
  actor: Actor,
  input?: { includeDeleted?: boolean },
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websitePage.findMany({
    where: input?.includeDeleted ? undefined : notDeleted,
    include: pageDetailInclude,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function getWebsitePage(actor: Actor, idOrSlug: string) {
  await assertWebsiteCmsAccess(actor);
  const page = await prisma.websitePage.findFirst({
    where: {
      ...notDeleted,
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: pageDetailInclude,
  });
  if (!page) {
    throw new WebsiteServiceError("Page not found", "NOT_FOUND");
  }
  return page;
}

export async function assertPageSlugAvailable(slug: string, excludeId?: string) {
  const existing = await prisma.websitePage.findFirst({
    where: {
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
