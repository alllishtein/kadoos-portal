import {
  FieldMissionStatus,
  SiteVisitStatus,
  type Prisma,
} from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  getPersianDateParts,
  getPersianMonthBounds,
} from "@/lib/utils/persian-date";
import { OperationsServiceError } from "../errors";
import { getOperationsReadScope } from "../calendar/permissions";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    schema.optional(),
  );

export const operationsReportQuerySchema = z.object({
  from: optional(z.string()),
  to: optional(z.string()),
  year: optional(z.coerce.number().int().min(1300).max(1600)),
  month: optional(z.coerce.number().int().min(1).max(12)),
  projectId: optional(z.string().cuid()),
  inspectorId: optional(z.string().cuid()),
});

export type OperationsReportFilters = z.infer<
  typeof operationsReportQuerySchema
>;

function parseDate(value: string, endOfDay: boolean): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new OperationsServiceError("Invalid report date", "VALIDATION");
  }
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}

export function parseOperationsReportFilters(raw: unknown): {
  filters: OperationsReportFilters;
  range: { from: Date; to: Date };
} {
  const parsed = operationsReportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid report filters", "VALIDATION");
  }
  const filters = parsed.data;

  if (filters.from || filters.to) {
    if (!filters.from || !filters.to) {
      throw new OperationsServiceError(
        "Both from and to are required",
        "VALIDATION",
      );
    }
    const from = parseDate(filters.from, false);
    const to = parseDate(filters.to, true);
    if (to < from || to.getTime() - from.getTime() > 366 * 86_400_000) {
      throw new OperationsServiceError("Invalid report range", "VALIDATION");
    }
    return { filters, range: { from, to } };
  }

  const current = getPersianDateParts(new Date());
  const year = filters.year ?? current.year;
  const month = filters.month ?? current.month;
  return { filters: { ...filters, year, month }, range: getPersianMonthBounds(year, month) };
}

export async function getOperationsSummary(actor: Actor, raw: unknown) {
  const { filters, range } = parseOperationsReportFilters(raw);
  const scope = await getOperationsReadScope(actor);

  const missionWhere: Prisma.FieldMissionWhereInput = {
    scheduledAt: { gte: range.from, lte: range.to },
    ...(filters.inspectorId
      ? { participants: { some: { userId: filters.inspectorId } } }
      : {}),
  };
  const visitAnd: Prisma.SiteVisitWhereInput[] = [
    scope.siteVisitWhere,
    { scheduledAt: { gte: range.from, lte: range.to } },
  ];
  if (filters.projectId) visitAnd.push({ projectId: filters.projectId });
  if (filters.inspectorId) {
    visitAnd.push({ participants: { some: { userId: filters.inspectorId } } });
  }

  const [missionGroups, visitGroups] = await Promise.all([
    scope.includeMissions
      ? prisma.fieldMission.groupBy({
          by: ["status"],
          where: missionWhere,
          _count: { _all: true },
        })
      : Promise.resolve([]),
    prisma.siteVisit.groupBy({
      by: ["status"],
      where: { AND: visitAnd },
      _count: { _all: true },
    }),
  ]);

  const missionByStatus = Object.fromEntries(
    missionGroups.map((row) => [row.status, row._count._all]),
  ) as Partial<Record<FieldMissionStatus, number>>;
  const siteVisitByStatus = Object.fromEntries(
    visitGroups.map((row) => [row.status, row._count._all]),
  ) as Partial<Record<SiteVisitStatus, number>>;
  const missionTotal = Object.values(missionByStatus).reduce(
    (sum, count) => sum + (count ?? 0),
    0,
  );
  const siteVisitTotal = Object.values(siteVisitByStatus).reduce(
    (sum, count) => sum + (count ?? 0),
    0,
  );

  return {
    filters,
    range,
    missions: {
      total: missionTotal,
      completed: missionByStatus.COMPLETED ?? 0,
      cancelled: missionByStatus.CANCELLED ?? 0,
      completionRate:
        missionTotal === 0
          ? 0
          : Math.round(((missionByStatus.COMPLETED ?? 0) / missionTotal) * 100),
      byStatus: missionByStatus,
    },
    siteVisits: {
      total: siteVisitTotal,
      reported: siteVisitByStatus.REPORTED ?? 0,
      closed: siteVisitByStatus.CLOSED ?? 0,
      cancelled: siteVisitByStatus.CANCELLED ?? 0,
      closureRate:
        siteVisitTotal === 0
          ? 0
          : Math.round(((siteVisitByStatus.CLOSED ?? 0) / siteVisitTotal) * 100),
      byStatus: siteVisitByStatus,
    },
  };
}
