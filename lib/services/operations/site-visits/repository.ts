import type {
  Prisma,
  SiteVisitStatus,
  VisitDiscipline,
} from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

const userSelect = {
  id: true,
  name: true,
  mobile: true,
  role: true,
} as const;

export const siteVisitDetailInclude = {
  project: {
    select: { id: true, name: true, code: true, companyId: true },
  },
  createdBy: { select: userSelect },
  participants: {
    orderBy: { createdAt: "asc" as const },
    include: { user: { select: userSelect } },
  },
  report: {
    include: {
      createdBy: { select: userSelect },
      attachments: { orderBy: { createdAt: "asc" as const } },
    },
  },
  events: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
    include: { actor: { select: userSelect } },
  },
} satisfies Prisma.SiteVisitInclude;

export async function findSiteVisitById(db: DbClient, id: string) {
  return db.siteVisit.findUnique({
    where: { id },
    include: siteVisitDetailInclude,
  });
}

export async function createSiteVisitRecord(
  db: DbClient,
  data: {
    projectId: string;
    discipline: VisitDiscipline;
    status: SiteVisitStatus;
    scheduledAt: Date | null;
    visitedAt: Date | null;
    summary: string | null;
    createdById: string;
  },
) {
  return db.siteVisit.create({
    data: {
      projectId: data.projectId,
      discipline: data.discipline,
      status: data.status,
      scheduledAt: data.scheduledAt,
      visitedAt: data.visitedAt,
      summary: data.summary,
      createdById: data.createdById,
    },
  });
}

export async function updateSiteVisitRecord(
  db: DbClient,
  id: string,
  data: Prisma.SiteVisitUncheckedUpdateInput,
) {
  return db.siteVisit.update({
    where: { id },
    data,
  });
}
