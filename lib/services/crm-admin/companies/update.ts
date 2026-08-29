import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { companyUpdateSchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { companyDetailSelect, findCompanyById } from "./repository";

export async function updateCompany(actor: Actor, id: string, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = companyUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid input", "VALIDATION");
  }

  const existing = await findCompanyById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
  }

  const data = parsed.data;
  if (
    data.name === undefined &&
    data.nameEn === undefined &&
    data.kind === undefined &&
    data.kinds === undefined &&
    data.sortOrder === undefined
  ) {
    throw new CrmAdminServiceError("No fields to update", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const company = await tx.company.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.nameEn !== undefined ? { nameEn: data.nameEn } : {}),
        ...(data.kind !== undefined ? { kind: data.kind } : {}),
        ...(data.kinds !== undefined ? { kinds: data.kinds } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
      select: companyDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "COMPANY_UPDATED",
      entityType: "Company",
      entityId: company.id,
      actorId: actor.id,
      metadata: { fields: Object.keys(data) },
    });

    return company;
  });
}
