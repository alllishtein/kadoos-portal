import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import {
  countInProgressVisitsForAssignment,
  findProjectAssignment,
  findProjectForAssignment,
} from "./repository";

/**
 * assignmentId is the assigned user's id. ProjectAssignment has no standalone
 * id; projectId + userId is its persisted composite key.
 */
export async function unassignProjectMember(
  actor: Actor,
  projectId: string,
  assignmentId: string,
) {
  await assertCrmAdminAccess(actor);

  return prisma.$transaction(async (tx) => {
    const [project, assignment] = await Promise.all([
      findProjectForAssignment(tx, projectId),
      findProjectAssignment(tx, projectId, assignmentId),
    ]);
    if (!project) {
      throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
    }
    if (!assignment) {
      throw new CrmAdminServiceError("Assignment not found", "NOT_FOUND");
    }

    const inProgressVisits = await countInProgressVisitsForAssignment(
      tx,
      projectId,
      assignmentId,
    );
    if (inProgressVisits > 0) {
      throw new CrmAdminServiceError(
        "Cannot remove assignment with in-progress site visit",
        "CONFLICT",
      );
    }

    await tx.projectAssignment.delete({
      where: {
        projectId_userId: { projectId, userId: assignmentId },
      },
    });

    await appendGapAuditEvent(tx, {
      module: "CRM_ADMIN",
      eventType: "ASSIGNMENT_REMOVED",
      entityType: "ProjectAssignment",
      entityId: `${projectId}:${assignmentId}`,
      actorId: actor.id,
      metadata: { projectId, userId: assignmentId },
    });

    return { ...assignment, id: assignment.userId };
  });
}
