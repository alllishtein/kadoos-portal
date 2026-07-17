import type {
  Prisma,
  RecruitmentEvent,
  RecruitmentEventType,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function writeRecruitmentEvent(
  db: Prisma.TransactionClient,
  input: {
    submissionId: string;
    actorId: string | null;
    type: RecruitmentEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<RecruitmentEvent> {
  const event = await db.recruitmentEvent.create({
    data: {
      submissionId: input.submissionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "RECRUITMENT",
    eventType: event.type,
    entityType: "CooperationSubmission",
    entityId: event.submissionId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

export async function appendRecruitmentEvent(
  db: DbClient,
  input: {
    submissionId: string;
    actorId: string | null;
    type: RecruitmentEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<RecruitmentEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeRecruitmentEvent(tx, input));
  }
  return writeRecruitmentEvent(db, input);
}

export async function listRecruitmentEvents(
  db: DbClient,
  submissionId: string,
) {
  return db.recruitmentEvent.findMany({
    where: { submissionId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  });
}
