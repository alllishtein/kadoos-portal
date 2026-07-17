import type {
  MissionEvent,
  MissionEventType,
  Prisma,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function writeMissionEvent(
  db: Prisma.TransactionClient,
  input: {
    missionId: string;
    actorId: string | null;
    type: MissionEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<MissionEvent> {
  const event = await db.missionEvent.create({
    data: {
      missionId: input.missionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "OPERATIONS",
    eventType: event.type,
    entityType: "FieldMission",
    entityId: event.missionId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

export async function appendMissionEvent(
  db: DbClient,
  input: {
    missionId: string;
    actorId: string | null;
    type: MissionEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<MissionEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeMissionEvent(tx, input));
  }
  return writeMissionEvent(db, input);
}

export async function listMissionEvents(db: DbClient, missionId: string) {
  return db.missionEvent.findMany({
    where: { missionId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  });
}
