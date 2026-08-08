import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  countCompanyDeleteBlockers,
  findCompanyById,
} from "./repository";

export async function deleteCompany(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findCompanyById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Company not found", "NOT_FOUND");
  }

  const blockers = await countCompanyDeleteBlockers(prisma, id);
  if (blockers.projects > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete company with projects",
      "CONFLICT",
    );
  }
  if (blockers.tickets > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete company with tickets",
      "CONFLICT",
    );
  }
  if (blockers.transactions > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete company with transactions",
      "CONFLICT",
    );
  }
  if (blockers.fieldMissions > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete company with field missions",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "COMPANY_DELETED",
      entityType: "Company",
      entityId: existing.id,
      actorId: actor.id,
      metadata: { name: existing.name, kind: existing.kind },
    });

    await tx.company.delete({ where: { id } });
    return { id: existing.id };
  });
}
