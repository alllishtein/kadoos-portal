import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  countActiveSiteVisitsForProject,
  countAssignmentsForProject,
  findProjectById,
  projectDetailSelect,
} from "./repository";

export async function deactivateProject(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);

  const existing = await findProjectById(prisma, id);
  if (!existing) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }
  if (!existing.isActive) {
    throw new CrmAdminServiceError("Project already inactive", "CONFLICT");
  }

  const [assignmentCount, activeVisitCount] = await Promise.all([
    countAssignmentsForProject(prisma, id),
    countActiveSiteVisitsForProject(prisma, id),
  ]);

  if (assignmentCount > 0) {
    throw new CrmAdminServiceError(
      "Cannot deactivate project with active assignments",
      "CONFLICT",
    );
  }
  if (activeVisitCount > 0) {
    throw new CrmAdminServiceError(
      "Cannot deactivate project with active site visits",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    const project = await tx.project.update({
      where: { id },
      data: { isActive: false },
      select: projectDetailSelect,
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "PROJECT_DEACTIVATED",
      entityType: "Project",
      entityId: project.id,
      actorId: actor.id,
      metadata: { companyId: project.companyId },
    });

    return project;
  });
}
