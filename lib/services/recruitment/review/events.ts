import type { Prisma, RecruitmentEventType } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export async function appendRecruitmentEvent(
  db: DbClient,
  input: {
    submissionId: string;
    actorId: string | null;
    type: RecruitmentEventType;
    meta?: Prisma.InputJsonValue;
  },
) {
  return db.recruitmentEvent.create({
    data: {
      submissionId: input.submissionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });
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
