import type { Prisma, SiteVisitEventType } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export async function appendSiteVisitEvent(
  db: DbClient,
  input: {
    siteVisitId: string;
    actorId: string | null;
    type: SiteVisitEventType;
    meta?: Prisma.InputJsonValue;
  },
) {
  return db.siteVisitEvent.create({
    data: {
      siteVisitId: input.siteVisitId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });
}

export async function listSiteVisitEvents(db: DbClient, siteVisitId: string) {
  return db.siteVisitEvent.findMany({
    where: { siteVisitId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  });
}
