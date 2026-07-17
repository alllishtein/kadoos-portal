import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { getOperationsReadScope } from "../calendar/permissions";
import { parseOperationsReportFilters } from "./summary";

export function overdueMissionWhere(
  now = new Date(),
): Prisma.FieldMissionWhereInput {
  return {
    status: { in: ["SCHEDULED", "IN_PROGRESS"] },
    scheduledAt: { lt: now },
  };
}

export async function getOverdueMissions(actor: Actor, raw: unknown) {
  const { filters, range } = parseOperationsReportFilters(raw);
  const scope = await getOperationsReadScope(actor);
  if (!scope.includeMissions) {
    return { filters, range, generatedAt: new Date(), items: [], total: 0 };
  }

  const now = new Date();
  const effectiveTo = range.to < now ? range.to : now;
  const items = await prisma.fieldMission.findMany({
    where: {
      AND: [
        overdueMissionWhere(now),
        { scheduledAt: { gte: range.from, lte: effectiveTo } },
        ...(filters.inspectorId
          ? [{ participants: { some: { userId: filters.inspectorId } } }]
          : []),
      ],
    },
    orderBy: { scheduledAt: "asc" },
    select: {
      id: true,
      agency: true,
      status: true,
      scheduledAt: true,
      companyLabel: true,
      company: { select: { name: true } },
      createdBy: { select: { name: true, mobile: true } },
      participants: {
        select: {
          role: true,
          user: { select: { name: true, mobile: true } },
        },
      },
    },
  });

  return {
    filters,
    range,
    generatedAt: now,
    items: items.map((item) => ({
      ...item,
      overdueDays: item.scheduledAt
        ? Math.max(
            1,
            Math.floor(
              (now.getTime() - item.scheduledAt.getTime()) / 86_400_000,
            ),
          )
        : 0,
    })),
    total: items.length,
  };
}
