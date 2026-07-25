import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { siteVisitParticipantSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import { appendSiteVisitEvent } from "./events";
import { findSiteVisitById, findSiteVisitForMutation } from "./repository";
import { isSiteVisitTerminal } from "../transitions";
import { notifySiteVisitAssigned } from "../notify";

async function assertEligibleParticipant(
  db: Parameters<typeof findSiteVisitById>[0],
  projectId: string,
  userId: string,
) {
  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, isActive: true },
  });
  if (!target || !target.isActive) {
    throw new OperationsServiceError("User not found", "NOT_FOUND");
  }

  if (
    target.role === "SUPER_ADMIN" ||
    target.role === "OPERATIONS_MANAGER"
  ) {
    return;
  }

  if (target.role !== "FIELD_INSPECTOR") {
    throw new OperationsServiceError(
      "Participant role not allowed",
      "VALIDATION",
    );
  }

  const assignment = await db.projectAssignment.findUnique({
    where: {
      projectId_userId: { projectId, userId: target.id },
    },
  });
  if (!assignment) {
    throw new OperationsServiceError(
      "Participant not assigned to project",
      "VALIDATION",
    );
  }
}

export async function addSiteVisitParticipant(
  actor: Actor,
  siteVisitId: string,
  raw: unknown,
) {
  await assertSiteVisitAccess(actor);
  const parsed = siteVisitParticipantSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid participant", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const visit = await findSiteVisitForMutation(tx, siteVisitId);
    if (!visit) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, visit.projectId, tx);
    if (isSiteVisitTerminal(visit.status)) {
      throw new OperationsServiceError(
        "Terminal visit cannot be modified",
        "VALIDATION",
      );
    }

    await assertEligibleParticipant(tx, visit.projectId, parsed.data.userId);

    const existing = await tx.siteVisitParticipant.findUnique({
      where: {
        siteVisitId_userId: {
          siteVisitId,
          userId: parsed.data.userId,
        },
      },
    });
    if (existing) {
      throw new OperationsServiceError("Already a participant", "CONFLICT");
    }

    const participant = await tx.siteVisitParticipant.create({
      data: {
        siteVisitId,
        userId: parsed.data.userId,
      },
    });

    await appendSiteVisitEvent(tx, {
      siteVisitId,
      actorId: actor.id,
      type: "PARTICIPANT_ADDED",
      meta: { participantId: participant.id, userId: participant.userId },
    });

    return {
      visit: await findSiteVisitById(tx, siteVisitId),
      participantUserId: participant.userId,
    };
  });

  notifySiteVisitAssigned(
    siteVisitId,
    outcome.participantUserId,
    actor,
  );
  return outcome.visit;
}

export async function removeSiteVisitParticipant(
  actor: Actor,
  siteVisitId: string,
  userId: string,
) {
  await assertSiteVisitAccess(actor);

  return prisma.$transaction(async (tx) => {
    const visit = await findSiteVisitForMutation(tx, siteVisitId);
    if (!visit) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, visit.projectId, tx);
    if (isSiteVisitTerminal(visit.status)) {
      throw new OperationsServiceError(
        "Terminal visit cannot be modified",
        "VALIDATION",
      );
    }

    const participant = await tx.siteVisitParticipant.findUnique({
      where: {
        siteVisitId_userId: { siteVisitId, userId },
      },
    });
    if (!participant) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    await tx.siteVisitParticipant.delete({ where: { id: participant.id } });

    await appendSiteVisitEvent(tx, {
      siteVisitId,
      actorId: actor.id,
      type: "PARTICIPANT_REMOVED",
      meta: { userId },
    });

    return findSiteVisitById(tx, siteVisitId);
  });
}
