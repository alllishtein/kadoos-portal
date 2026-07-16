import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { OperationsServiceError } from "./errors";
import {
  canAccessSiteVisits,
  canManageMissions,
  listAssignedProjectIds,
} from "./permissions";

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
  if (!canManageMissions(actor.role) && !canAccessSiteVisits(actor.role)) {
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

  if (canManageMissions(actor.role)) {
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
          where: {
            status: { in: ["SCHEDULED", "IN_PROGRESS"] },
            scheduledAt: { lt: now },
          },
        }),
      ]);

    empty.activeMissions = activeMissions;
    empty.myMissions = myMissions;
    empty.completedMissionsThisMonth = completedMissionsThisMonth;
    empty.overdueMissions = overdueMissions;
  }

  if (canAccessSiteVisits(actor.role)) {
    let projectFilter: { projectId?: { in: string[] } } = {};
    if (actor.role === "FIELD_INSPECTOR") {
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
