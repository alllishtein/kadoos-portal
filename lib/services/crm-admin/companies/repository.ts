import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export const companyListSelect = {
  id: true,
  name: true,
  nameEn: true,
  kind: true,
  kinds: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      projects: true,
      tickets: true,
      transactions: true,
      fieldMissions: true,
    },
  },
} satisfies Prisma.CompanySelect;

export const companyDetailSelect = {
  ...companyListSelect,
  projects: {
    orderBy: { name: "asc" as const },
    select: {
      id: true,
      name: true,
      code: true,
      isActive: true,
    },
  },
} satisfies Prisma.CompanySelect;

export async function findCompanyById(db: DbClient, id: string) {
  return db.company.findUnique({
    where: { id },
    select: companyDetailSelect,
  });
}

export async function countActiveProjectsForCompany(
  db: DbClient,
  companyId: string,
) {
  return db.project.count({
    where: { companyId, isActive: true },
  });
}

/** Counts that block hard delete (any related row, active or not). */
export async function countCompanyDeleteBlockers(
  db: DbClient,
  companyId: string,
) {
  const [projects, tickets, transactions, fieldMissions] = await Promise.all([
    db.project.count({ where: { companyId } }),
    db.ticket.count({ where: { companyId } }),
    db.transaction.count({ where: { companyId } }),
    db.fieldMission.count({ where: { companyId } }),
  ]);
  return { projects, tickets, transactions, fieldMissions };
}
