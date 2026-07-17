import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export const companyListSelect = {
  id: true,
  name: true,
  nameEn: true,
  kind: true,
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
