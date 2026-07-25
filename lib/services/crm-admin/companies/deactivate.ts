import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  companyDetailSelect,
  countActiveProjectsForCompany,
  findCompanyById,
} from "./repository";

export async function deactivateCompany(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findCompanyById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new CrmAdminServiceError("Company already inactive", "CONFLICT");
  }

  const activeProjects = await countActiveProjectsForCompany(prisma, id);
  if (activeProjects > 0) {
    throw new CrmAdminServiceError(
      "Cannot deactivate company with active projects",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    const company = await tx.company.update({
      where: { id },
      data: { isActive: false },
      select: companyDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "COMPANY_DEACTIVATED",
      entityType: "Company",
      entityId: company.id,
      actorId: actor.id,
      metadata: { name: company.name },
    });

    return company;
  });
}
