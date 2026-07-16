import type {
  FieldMissionStatus,
  MissionAgency,
  Prisma,
} from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

const userSelect = {
  id: true,
  name: true,
  mobile: true,
  role: true,
} as const;

export const missionDetailInclude = {
  company: { select: { id: true, name: true, kind: true } },
  createdBy: { select: userSelect },
  participants: {
    orderBy: { createdAt: "asc" as const },
    include: { user: { select: userSelect } },
  },
  comments: {
    orderBy: { createdAt: "asc" as const },
    include: { author: { select: userSelect } },
  },
  events: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
    include: { actor: { select: userSelect } },
  },
} satisfies Prisma.FieldMissionInclude;

export async function findMissionById(db: DbClient, id: string) {
  return db.fieldMission.findUnique({
    where: { id },
    include: missionDetailInclude,
  });
}

/** Lightweight row for mutate/authorize paths (no timeline). */
export async function findMissionForMutation(db: DbClient, id: string) {
  return db.fieldMission.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      departedAt: true,
      returnedAt: true,
      completedAt: true,
      createdById: true,
    },
  });
}

export async function createMissionRecord(
  db: DbClient,
  data: {
    agency: MissionAgency;
    status: FieldMissionStatus;
    companyId: string | null;
    companyLabel: string | null;
    scheduledAt: Date | null;
    departedAt: Date | null;
    returnedAt: Date | null;
    notes: string | null;
    createdById: string;
  },
) {
  return db.fieldMission.create({
    data: {
      agency: data.agency,
      status: data.status,
      companyId: data.companyId,
      companyLabel: data.companyLabel,
      scheduledAt: data.scheduledAt,
      departedAt: data.departedAt,
      returnedAt: data.returnedAt,
      notes: data.notes,
      createdById: data.createdById,
    },
  });
}

export async function updateMissionRecord(
  db: DbClient,
  id: string,
  data: Prisma.FieldMissionUncheckedUpdateInput,
) {
  return db.fieldMission.update({
    where: { id },
    data,
  });
}
