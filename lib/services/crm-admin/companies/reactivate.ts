import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  companyDetailSelect,
  findCompanyById,
} from "./repository";

export async function reactivateCompany(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findCompanyById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
  }
  if (existing.isActive) {
    throw new CrmAdminServiceError("Company already active", "CONFLICT");
  }

  return prisma.$transaction(async (tx) => {
    const company = await tx.company.update({
      where: { id },
      data: { isActive: true },
      select: companyDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "COMPANY_REACTIVATED",
      entityType: "Company",
      entityId: company.id,
      actorId: actor.id,
      metadata: { name: company.name },
    });

    return company;
  });
}
