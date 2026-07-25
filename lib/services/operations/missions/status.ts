import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { missionStatusSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";
import {
  assertMissionTransition,
} from "../transitions";
import { appendMissionEvent } from "./events";
import {
  findMissionById,
  findMissionForMutation,
  updateMissionRecord,
} from "./repository";
import {
  notifyMissionStatusChanged,
} from "../notify";

export { assertMissionTransition, isMissionTerminal } from "../transitions";

export async function transitionMissionStatus(
  actor: Actor,
  missionId: string,
  raw: unknown,
) {
  await assertMissionAccess(actor);
  const parsed = missionStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid status", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const existing = await findMissionForMutation(tx, missionId);
    if (!existing) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }

    const from = existing.status;
    const to = parsed.data.status;
    assertMissionTransition(from, to);

    const patch: {
      status: typeof to;
      departedAt?: Date;
      returnedAt?: Date;
      completedAt?: Date | null;
    } = { status: to };

    if (to === "IN_PROGRESS" && !existing.departedAt) {
      patch.departedAt = new Date();
    }
    if (to === "COMPLETED") {
      if (!existing.returnedAt) {
        patch.returnedAt = new Date();
      }
      patch.completedAt = new Date();
    }
    if (to === "CANCELLED") {
      patch.completedAt = null;
    }

    await updateMissionRecord(tx, missionId, patch);

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "STATUS_CHANGED",
      meta: { from, to },
    });

    if (to === "COMPLETED") {
      await appendMissionEvent(tx, {
        missionId,
        actorId: actor.id,
        type: "COMPLETED",
        meta: { from },
      });
    }
    if (to === "CANCELLED") {
      await appendMissionEvent(tx, {
        missionId,
        actorId: actor.id,
        type: "CANCELLED",
        meta: { from },
      });
    }

    return {
      mission: await findMissionById(tx, missionId),
      from,
      to,
    };
  });

  if (outcome.mission) {
    notifyMissionStatusChanged(outcome.mission, outcome.from, outcome.to, actor);
  }
  return outcome.mission;
}
