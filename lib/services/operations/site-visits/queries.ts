import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  siteVisitFilterSchema,
  type SiteVisitFilters,
} from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertSiteVisitAccess,
  canBypassProjectAssignment,
  listAssignedProjectIds,
} from "../permissions";

import { parseDayBound } from "@/lib/utils/parse-day-bound";

export function buildSiteVisitWhere(
  filters: SiteVisitFilters,
  scopeProjectIds: string[] | null,
): Prisma.SiteVisitWhereInput {
  const where: Prisma.SiteVisitWhereInput = {};

  if (scopeProjectIds) {
    where.projectId = { in: scopeProjectIds };
  }

  if (filters.status) where.status = filters.status;
  if (filters.projectId) {
    where.projectId = scopeProjectIds
      ? { in: scopeProjectIds.filter((id) => id === filters.projectId) }
      : filters.projectId;
  }
  if (filters.discipline) {
    where.OR = [
      { discipline: filters.discipline },
      { disciplines: { has: filters.discipline } },
    ];
  }
  if (filters.participantId) {
    where.participants = { some: { userId: filters.participantId } };
  }

  const and: Prisma.SiteVisitWhereInput[] = [];

  if (filters.q) {
    and.push({
      summary: { contains: filters.q, mode: "insensitive" },
    });
  }

  const from = parseDayBound(filters.dateFrom, false);
  const to = parseDayBound(filters.dateTo, true);
  if (from || to) {
    and.push({
      OR: [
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
      ],
    });
  }

  if (and.length > 0) {
    where.AND = and;
  }

  return where;
}

export async function listSiteVisits(actor: Actor, rawFilters: unknown) {
  await assertSiteVisitAccess(actor);
  const parsed = siteVisitFilterSchema.safeParse(rawFilters ?? {});
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid filters", "VALIDATION");
  }

  const filters = parsed.data;
  let scopeProjectIds: string[] | null = null;
  if (!canBypassProjectAssignment(actor.role)) {
    scopeProjectIds = await listAssignedProjectIds(prisma, actor.id);
    if (scopeProjectIds.length === 0) {
      return { items: [], total: 0, skip: filters.skip ?? 0, take: filters.take ?? 50 };
    }
  }

  const where = buildSiteVisitWhere(filters, scopeProjectIds);
  if (
    filters.projectId &&
    scopeProjectIds &&
    !scopeProjectIds.includes(filters.projectId)
  ) {
    return { items: [], total: 0, skip: filters.skip ?? 0, take: filters.take ?? 50 };
  }

  const take = filters.take ?? 50;
  const skip = filters.skip ?? 0;

  const [items, total] = await Promise.all([
    prisma.siteVisit.findMany({
      where,
      orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
      skip,
      take,
      include: {
        project: { select: { id: true, name: true, code: true } },
        createdBy: { select: { id: true, name: true, mobile: true } },
        participants: {
          include: {
            user: { select: { id: true, name: true, mobile: true, role: true } },
          },
        },
        report: { select: { id: true, createdAt: true } },
        _count: { select: { events: true } },
      },
    }),
    prisma.siteVisit.count({ where }),
  ]);

  return { items, total, skip, take };
}
