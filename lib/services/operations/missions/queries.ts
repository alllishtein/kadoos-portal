import type { FieldMissionStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  missionFilterSchema,
  type MissionFilters,
} from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import { assertMissionAccess } from "../permissions";

function parseDayBound(value: string | undefined, endOfDay: boolean): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    d.setHours(23, 59, 59, 999);
  }
  return d;
}

export function buildMissionWhere(
  filters: MissionFilters,
): Prisma.FieldMissionWhereInput {
  const where: Prisma.FieldMissionWhereInput = {};

  if (filters.status) where.status = filters.status;
  if (filters.companyId) where.companyId = filters.companyId;
  if (filters.agency) where.agency = filters.agency;
  if (filters.participantId) {
    where.participants = { some: { userId: filters.participantId } };
  }

  if (filters.q) {
    where.notes = { contains: filters.q, mode: "insensitive" };
  }

  const from = parseDayBound(filters.dateFrom, false);
  const to = parseDayBound(filters.dateTo, true);
  if (from || to) {
    where.OR = [
      {
        scheduledAt: {
          ...(from ? { gte: from } : {}),
          ...(to ? { lte: to } : {}),
        },
      },
      {
        AND: [
          { scheduledAt: null },
          {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          },
        ],
      },
    ];
  }

  return where;
}

export async function listMissions(actor: Actor, rawFilters: unknown) {
  assertMissionAccess(actor);
  const parsed = missionFilterSchema.safeParse(rawFilters ?? {});
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid filters", "VALIDATION");
  }

  const filters = parsed.data;
  const where = buildMissionWhere(filters);
  const take = filters.take ?? 50;
  const skip = filters.skip ?? 0;

  const [items, total] = await Promise.all([
    prisma.fieldMission.findMany({
      where,
      orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
      skip,
      take,
      include: {
        company: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true, mobile: true } },
        participants: {
          include: {
            user: { select: { id: true, name: true, mobile: true, role: true } },
          },
        },
        _count: { select: { comments: true, events: true } },
      },
    }),
    prisma.fieldMission.count({ where }),
  ]);

  return { items, total, skip, take };
}

export type { FieldMissionStatus };
