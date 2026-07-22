import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { OperationsServiceError } from "./errors";
import {
  hasMissionAccess,
  hasSiteVisitAccess,
  listAssignedProjectIds,
} from "./permissions";
import { overdueMissionWhere } from "./reports/overdue";

export type OperationsCounters = {
  activeMissions: number;
  myMissions: number;
  upcomingSiteVisits: number;
  completedMissionsThisMonth: number;
  overdueMissions: number;
};

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

export async function getOperationsCounters(
  actor: Actor,
): Promise<OperationsCounters> {
  const canMissions = await hasMissionAccess(actor);
  const canVisits = await hasSiteVisitAccess(actor);
  if (!canMissions && !canVisits) {
    throw new OperationsServiceError("Forbidden", "FORBIDDEN");
  }

  const now = new Date();
  const monthFrom = startOfMonth(now);
  const monthTo = endOfMonth(now);

  const empty: OperationsCounters = {
    activeMissions: 0,
    myMissions: 0,
    upcomingSiteVisits: 0,
    completedMissionsThisMonth: 0,
    overdueMissions: 0,
  };

  if (canMissions) {
    const [activeMissions, myMissions, completedMissionsThisMonth, overdueMissions] =
      await Promise.all([
        prisma.fieldMission.count({
          where: { status: "IN_PROGRESS" },
        }),
        prisma.fieldMission.count({
          where: {
            status: { in: ["DRAFT", "SCHEDULED", "IN_PROGRESS"] },
            OR: [
              { createdById: actor.id },
              { participants: { some: { userId: actor.id } } },
            ],
          },
        }),
        prisma.fieldMission.count({
          where: {
            status: "COMPLETED",
            completedAt: { gte: monthFrom, lte: monthTo },
          },
        }),
        prisma.fieldMission.count({
          where: overdueMissionWhere(now),
        }),
      ]);

    empty.activeMissions = activeMissions;
    empty.myMissions = myMissions;
    empty.completedMissionsThisMonth = completedMissionsThisMonth;
    empty.overdueMissions = overdueMissions;
  }

  if (canVisits) {
    let projectFilter: { projectId?: { in: string[] } } = {};
    if (!canMissions) {
      const ids = await listAssignedProjectIds(prisma, actor.id);
      if (ids.length === 0) {
        empty.upcomingSiteVisits = 0;
        return empty;
      }
      projectFilter = { projectId: { in: ids } };
    }

    empty.upcomingSiteVisits = await prisma.siteVisit.count({
      where: {
        ...projectFilter,
        status: "SCHEDULED",
        OR: [
          { scheduledAt: { gte: now } },
          { scheduledAt: null },
        ],
      },
    });
  }

  return empty;
}
