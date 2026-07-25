import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { missionCommentSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";
import { appendMissionEvent } from "./events";
import { findMissionById, findMissionForMutation } from "./repository";
import { isMissionTerminal } from "../transitions";
import { notifyMissionCommentAdded } from "../notify";

export async function addMissionComment(
  actor: Actor,
  missionId: string,
  raw: unknown,
) {
  await assertMissionAccess(actor);
  const parsed = missionCommentSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid comment", "VALIDATION");
  }

  const mission = await prisma.$transaction(async (tx) => {
    const row = await findMissionForMutation(tx, missionId);
    if (!row) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    if (isMissionTerminal(row.status)) {
      throw new OperationsServiceError(
        "Terminal mission cannot be modified",
        "VALIDATION",
      );
    }

    const comment = await tx.missionComment.create({
      data: {
        missionId,
        authorId: actor.id,
        body: parsed.data.body,
      },
    });

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "COMMENT_ADDED",
      meta: { commentId: comment.id },
    });

    return findMissionById(tx, missionId);
  });

  if (mission) {
    notifyMissionCommentAdded(mission, actor);
  }
  return mission;
}

export async function updateMissionComment(
  actor: Actor,
  missionId: string,
  commentId: string,
  raw: unknown,
) {
  await assertMissionAccess(actor);
  const parsed = missionCommentSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid comment", "VALIDATION");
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

    const comment = await tx.missionComment.findFirst({
      where: { id: commentId, missionId },
    });
    if (!comment) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    if (
      comment.authorId !== actor.id &&
      actor.role !== "SUPER_ADMIN" &&
      actor.role !== "OPERATIONS_MANAGER"
    ) {
      throw new OperationsServiceError("Forbidden", "FORBIDDEN");
    }

    await tx.missionComment.update({
      where: { id: commentId },
      data: { body: parsed.data.body },
    });

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "COMMENT_UPDATED",
      meta: { commentId },
    });

    return findMissionById(tx, missionId);
  });
}
