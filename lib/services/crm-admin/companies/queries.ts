import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { companyListQuerySchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { companyDetailSelect, companyListSelect, findCompanyById } from "./repository";

export async function listCompanies(actor: Actor, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = companyListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid query", "VALIDATION");
  }

  const { page, pageSize, q, kind, isActive } = parsed.data;
  const skip = (page - 1) * pageSize;
  const where: Prisma.CompanyWhereInput = {
    ...(kind ? { kind } : {}),
    ...(isActive === "true"
      ? { isActive: true }
      : isActive === "false"
        ? { isActive: false }
        : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { nameEn: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.company.findMany({
      where,
      select: companyListSelect,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip,
      take: pageSize,
    }),
    prisma.company.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getCompany(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);
  const company = await findCompanyById(prisma, id);
  if (!company) {
    throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
  }
  return company;
}

export { companyDetailSelect };
