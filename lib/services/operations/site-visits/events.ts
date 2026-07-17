import type {
  Prisma,
  SiteVisitEvent,
  SiteVisitEventType,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function writeSiteVisitEvent(
  db: Prisma.TransactionClient,
  input: {
    siteVisitId: string;
    actorId: string | null;
    type: SiteVisitEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<SiteVisitEvent> {
  const event = await db.siteVisitEvent.create({
    data: {
      siteVisitId: input.siteVisitId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "OPERATIONS",
    eventType: event.type,
    entityType: "SiteVisit",
    entityId: event.siteVisitId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

export async function appendSiteVisitEvent(
  db: DbClient,
  input: {
    siteVisitId: string;
    actorId: string | null;
    type: SiteVisitEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<SiteVisitEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeSiteVisitEvent(tx, input));
  }
  return writeSiteVisitEvent(db, input);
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
