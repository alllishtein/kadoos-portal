import { FieldMissionStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  createMissionSchema,
  updateMissionSchema,
} from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";
import { appendMissionEvent } from "./events";
import {
  createMissionRecord,
  findMissionById,
  findMissionForMutation,
  updateMissionRecord,
} from "./repository";
import { isMissionTerminal } from "../transitions";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new OperationsServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

export async function createMission(actor: Actor, raw: unknown) {
  await assertMissionAccess(actor);
  const parsed = createMissionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid mission", "VALIDATION");
  }
  const input = parsed.data;
  const status = input.status ?? FieldMissionStatus.DRAFT;
  if (status !== FieldMissionStatus.DRAFT && status !== FieldMissionStatus.SCHEDULED) {
    throw new OperationsServiceError(
      "New missions must start as DRAFT or SCHEDULED",
      "VALIDATION",
    );
  }

  return prisma.$transaction(async (tx) => {
    const row = await createMissionRecord(tx, {
      agency: input.agency,
      status,
      companyId: input.companyId ?? null,
      companyLabel: input.companyLabel ?? null,
      scheduledAt: parseOptionalDate(input.scheduledAt),
      departedAt: parseOptionalDate(input.departedAt),
      returnedAt: parseOptionalDate(input.returnedAt),
      notes: input.notes ?? null,
      createdById: actor.id,
    });

    await appendMissionEvent(tx, {
      missionId: row.id,
      actorId: actor.id,
      type: "CREATED",
      meta: { status: row.status, agency: row.agency },
    });

    return findMissionById(tx, row.id);
  });
}

export async function updateMission(
  actor: Actor,
  missionId: string,
  raw: unknown,
) {
  await assertMissionAccess(actor);
  const parsed = updateMissionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid mission", "VALIDATION");
  }
  if (parsed.data.status !== undefined) {
    throw new OperationsServiceError(
      "Use transitionMissionStatus to change status",
      "VALIDATION",
    );
  }

  return prisma.$transaction(async (tx) => {
    const existing = await findMissionForMutation(tx, missionId);
    if (!existing) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    if (isMissionTerminal(existing.status)) {
      throw new OperationsServiceError(
        "Terminal mission cannot be updated",
        "VALIDATION",
      );
    }

    const input = parsed.data;
    await updateMissionRecord(tx, missionId, {
      ...(input.agency !== undefined ? { agency: input.agency } : {}),
      ...(input.companyId !== undefined ? { companyId: input.companyId } : {}),
      ...(input.companyLabel !== undefined
        ? { companyLabel: input.companyLabel }
        : {}),
      ...(input.scheduledAt !== undefined
        ? { scheduledAt: parseOptionalDate(input.scheduledAt) }
        : {}),
      ...(input.departedAt !== undefined
        ? { departedAt: parseOptionalDate(input.departedAt) }
        : {}),
      ...(input.returnedAt !== undefined
        ? { returnedAt: parseOptionalDate(input.returnedAt) }
        : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    });

    await appendMissionEvent(tx, {
      missionId,
      actorId: actor.id,
      type: "UPDATED",
      meta: { fields: Object.keys(input) },
    });

    return findMissionById(tx, missionId);
  });
}

export async function getMission(actor: Actor, missionId: string) {
  await assertMissionAccess(actor);
  const row = await findMissionById(prisma, missionId);
  if (!row) {
    throw new OperationsServiceError("Not found", "NOT_FOUND");
  }
  return row;
}
