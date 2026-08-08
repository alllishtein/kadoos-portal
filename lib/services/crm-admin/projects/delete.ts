import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  countProjectDeleteBlockers,
  findProjectById,
} from "./repository";

export async function deleteProject(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findProjectById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }

  const blockers = await countProjectDeleteBlockers(prisma, id);
  if (blockers.siteVisits > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete project with site visits",
      "CONFLICT",
    );
  }
  if (blockers.transactions > 0) {
    throw new CrmAdminServiceError(
      "Cannot delete project with transactions",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "PROJECT_DELETED",
      entityType: "Project",
      entityId: existing.id,
      actorId: actor.id,
      metadata: {
        name: existing.name,
        code: existing.code,
        companyId: existing.companyId,
      },
    });

    // ProjectAssignment cascades via schema onDelete.
    await tx.project.delete({ where: { id } });
    return { id: existing.id };
  });
}
