import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { companyCreateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { companyDetailSelect } from "./repository";

export async function createCompany(actor: Actor, raw: unknown) {
  assertCrmAdminAccess(actor);
  const parsed = companyCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const data = parsed.data;
  return prisma.company.create({
    data: {
      name: data.name,
      nameEn: data.nameEn ?? null,
      kind: data.kind,
      sortOrder: data.sortOrder ?? 0,
      isActive: true,
    },
    select: companyDetailSelect,
  });
}
