import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { notDeleted } from "../repository";

export async function listWebsiteMedia(
  actor: Actor,
  input?: {
    folder?: string;
    q?: string;
    tag?: string;
    includeDeleted?: boolean;
  },
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMedia.findMany({
    where: {
      ...(input?.includeDeleted ? {} : notDeleted),
      ...(input?.folder ? { folder: input.folder } : {}),
      ...(input?.tag
        ? {
            tags: {
              some: {
                tag: {
                  OR: [
                    { slug: input.tag },
                    { title: { contains: input.tag, mode: "insensitive" } },
                  ],
                },
              },
            },
          }
        : {}),
      ...(input?.q
        ? {
            OR: [
              { filename: { contains: input.q, mode: "insensitive" } },
              { altText: { contains: input.q, mode: "insensitive" } },
              { caption: { contains: input.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      _count: { select: { posts: true, versions: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
