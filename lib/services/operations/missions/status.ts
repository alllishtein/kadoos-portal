import type { FieldMissionStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { missionStatusSchema } from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";
import { appendMissionEvent } from "./events";
import { findMissionById, updateMissionRecord } from "./repository";

const ALLOWED: Record<FieldMissionStatus, FieldMissionStatus[]> = {
  DRAFT: ["SCHEDULED", "CANCELLED"],
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function assertMissionTransition(
  from: FieldMissionStatus,
  to: FieldMissionStatus,
) {
  if (from === to) {
    throw new OperationsServiceError("Status unchanged", "VALIDATION");
  }
  if (!ALLOWED[from].includes(to)) {
    throw new OperationsServiceError(
      `Invalid transition ${from} → ${to}`,
      "VALIDATION",
    );
  }
}

export function isMissionTerminal(status: FieldMissionStatus): boolean {
  return status === "COMPLETED" || status === "CANCELLED";
}

export async function transitionMissionStatus(
  actor: Actor,
  missionId: string,
  raw: unknown,
) {
  assertMissionAccess(actor);
  const parsed = missionStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid status", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const existing = await findMissionById(tx, missionId);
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
    } = { status: to };

    if (to === "IN_PROGRESS" && !existing.departedAt) {
      patch.departedAt = new Date();
    }
    if (to === "COMPLETED" && !existing.returnedAt) {
      patch.returnedAt = new Date();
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

    return findMissionById(tx, missionId);
  });
}
