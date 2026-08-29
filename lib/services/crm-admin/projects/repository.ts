import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

/** Non-terminal site visit statuses that block project deactivation. */
export const ACTIVE_SITE_VISIT_STATUSES = [
  "SCHEDULED",
  "IN_PROGRESS",
  "REPORTED",
] as const;

export const projectListSelect = {
  id: true,
  name: true,
  code: true,
  caseNumber: true,
  zone: true,
  referrerName: true,
  approvedAreaM2: true,
  executedAreaM2: true,
  referredAt: true,
  ownerApplicantName: true,
  companyId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  company: {
    select: { id: true, name: true, kind: true, kinds: true, isActive: true },
  },
  _count: {
    select: {
      assignments: true,
      siteVisits: true,
      transactions: true,
    },
  },
} satisfies Prisma.ProjectSelect;

export const projectDetailSelect = {
  ...projectListSelect,
  assignments: {
    orderBy: { createdAt: "asc" as const },
    select: {
      userId: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          mobile: true,
          role: true,
          isActive: true,
        },
      },
    },
  },
  attachments: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      createdAt: true,
      uploadedById: true,
    },
  },
} satisfies Prisma.ProjectSelect;

export async function findProjectById(db: DbClient, id: string) {
  return db.project.findUnique({
    where: { id },
    select: projectDetailSelect,
  });
}

export async function countAssignmentsForProject(
  db: DbClient,
  projectId: string,
) {
  return db.projectAssignment.count({ where: { projectId } });
}

export async function countActiveSiteVisitsForProject(
  db: DbClient,
  projectId: string,
) {
  return db.siteVisit.count({
    where: {
      projectId,
      status: { in: [...ACTIVE_SITE_VISIT_STATUSES] },
    },
  });
}

/** Counts that block hard delete (any visit / finance link). */
export async function countProjectDeleteBlockers(
  db: DbClient,
  projectId: string,
) {
  const [siteVisits, transactions] = await Promise.all([
    db.siteVisit.count({ where: { projectId } }),
    db.transaction.count({ where: { projectId } }),
  ]);
  return { siteVisits, transactions };
}
