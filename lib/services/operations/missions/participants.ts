import { MissionParticipantRole } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { missionParticipantSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";
import { appendMissionEvent } from "./events";
import { findMissionById, findMissionForMutation } from "./repository";
import { isMissionTerminal } from "../transitions";

export async function addMissionParticipant(
  actor: Actor,
  missionId: string,
  raw: unknown,
) {
  await assertMissionAccess(actor);
  const parsed = missionParticipantSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid participant", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const mission = await findMissionForMutation(tx, missionId);
    if (!mission) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    if (isMissionTerminal(mission.status)) {
      throw new OperationsServiceError(
        "Terminal mission cannot be modified",
        "VALIDATION",
      );
    }

    const user = await tx.user.findUnique({
      where: { id: parsed.data.userId },
      select: { id: true, isActive: true, role: true },
    });
    if (!user || !user.isActive) {
      throw new OperationsServiceError("User not found", "NOT_FOUND");
    }
    if (
      user.role === "EXTERNAL_USER" ||
      user.role === "COLLABORATING_ENGINEER" ||
      user.role === "ACCOUNTANT"
    ) {
      throw new OperationsServiceError(
        "Participant role not allowed",
        "VALIDATION",
      );
    }

    const existing = await tx.missionParticipant.findUnique({
      where: {
        missionId_userId: {
          missionId,
          userId: parsed.data.userId,
        },
      },
    });
    if (existing) {
      throw new OperationsServiceError("Already a participant", "CONFLICT");
    }

    const role = parsed.data.role ?? MissionParticipantRole.COMPANION;
    const participant = await tx.missionParticipant.create({
      data: {
        missionId,
        userId: parsed.data.userId,
        role,
      },
    });

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "PARTICIPANT_ADDED",
      meta: { participantId: participant.id, userId: participant.userId, role },
    });

    return findMissionById(tx, missionId);
  });
}

export async function removeMissionParticipant(
  actor: Actor,
  missionId: string,
  userId: string,
) {
  await assertMissionAccess(actor);

  return prisma.$transaction(async (tx) => {
    const mission = await findMissionForMutation(tx, missionId);
    if (!mission) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    if (isMissionTerminal(mission.status)) {
      throw new OperationsServiceError(
        "Terminal mission cannot be modified",
        "VALIDATION",
      );
    }

    const participant = await tx.missionParticipant.findUnique({
      where: {
        missionId_userId: { missionId, userId },
      },
    });
    if (!participant) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    await tx.missionParticipant.delete({ where: { id: participant.id } });

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "PARTICIPANT_REMOVED",
      meta: { userId, role: participant.role },
    });

    return findMissionById(tx, missionId);
  });
}
