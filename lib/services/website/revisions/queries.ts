import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { WebsiteServiceError } from "../errors";

export type WebsiteRevisionListItem = {
  id: string;
  pageId: string | null;
  postId: string | null;
  note: string | null;
  createdById: string | null;
  createdAt: Date;
  snapshotKeys: string[];
};

export async function listWebsiteRevisions(
  actor: Actor,
  input: { pageId?: string; postId?: string; take?: number },
): Promise<WebsiteRevisionListItem[]> {
  await assertWebsiteCmsAccess(actor);
  if (!input.pageId && !input.postId) {
    throw new WebsiteServiceError("pageId or postId required", "VALIDATION");
  }
  if (input.pageId && input.postId) {
    throw new WebsiteServiceError(
      "Provide only one of pageId/postId",
      "VALIDATION",
    );
  }

  const take = Math.min(50, Math.max(1, input.take ?? 20));
  const rows = await prisma.websiteRevision.findMany({
    where: {
      ...(input.pageId ? { pageId: input.pageId } : {}),
      ...(input.postId ? { postId: input.postId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      pageId: true,
      postId: true,
      note: true,
      createdById: true,
      createdAt: true,
      snapshot: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    pageId: row.pageId,
    postId: row.postId,
    note: row.note,
    createdById: row.createdById,
    createdAt: row.createdAt,
    snapshotKeys:
      row.snapshot &&
      typeof row.snapshot === "object" &&
      !Array.isArray(row.snapshot)
        ? Object.keys(row.snapshot as object)
        : [],
  }));
}

export async function getWebsiteRevision(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const revision = await prisma.websiteRevision.findUnique({
    where: { id },
  });
  if (!revision) {
    throw new WebsiteServiceError("Revision not found", "NOT_FOUND");
  }
  return revision;
}
