import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { notDeleted } from "../repository";

export async function listWebsiteMedia(
  actor: Actor,
  input?: { folder?: string; q?: string; includeDeleted?: boolean },
) {
  assertWebsiteCmsAccess(actor);
  return prisma.websiteMedia.findMany({
    where: {
      ...(input?.includeDeleted ? {} : notDeleted),
      ...(input?.folder ? { folder: input.folder } : {}),
      ...(input?.q
        ? {
            OR: [
              { filename: { contains: input.q, mode: "insensitive" } },
              { altText: { contains: input.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      _count: { select: { posts: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
