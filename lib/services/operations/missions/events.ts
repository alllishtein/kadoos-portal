import type { MissionEventType, Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export async function appendMissionEvent(
  db: DbClient,
  input: {
    missionId: string;
    actorId: string | null;
    type: MissionEventType;
    meta?: Prisma.InputJsonValue;
  },
) {
  return db.missionEvent.create({
    data: {
      missionId: input.missionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });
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
