import type {
  FieldMissionStatus,
  MissionAgency,
  SiteVisitStatus,
  VisitDiscipline,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { getOperationsReadScope } from "../calendar/permissions";
import { parseOperationsReportFilters } from "./summary";

type InspectorWorkloadRow = {
  inspectorId: string;
  inspectorName: string;
  missionCount: number;
  siteVisitCount: number;
  openSiteVisitCount: number;
};

function incrementRecord<T extends string>(
  record: Partial<Record<T, number>>,
  key: T,
) {
  record[key] = (record[key] ?? 0) + 1;
}

export async function getOperationsBreakdown(actor: Actor, raw: unknown) {
  const { filters, range } = parseOperationsReportFilters(raw);
  const scope = await getOperationsReadScope(actor);
  const inspectorId =
    actor.role === "FIELD_INSPECTOR" ? actor.id : filters.inspectorId;

  const [missions, siteVisits] = await Promise.all([
    scope.includeMissions
      ? prisma.fieldMission.findMany({
          where: {
            scheduledAt: { gte: range.from, lte: range.to },
            ...(inspectorId
              ? { participants: { some: { userId: inspectorId } } }
              : {}),
          },
          select: {
            agency: true,
            status: true,
            participants: {
              select: {
                user: {
                  select: { id: true, name: true, mobile: true, role: true },
                },
              },
            },
          },
        })
      : Promise.resolve([]),
    prisma.siteVisit.findMany({
      where: {
        AND: [
          scope.siteVisitWhere,
          { scheduledAt: { gte: range.from, lte: range.to } },
          ...(filters.projectId ? [{ projectId: filters.projectId }] : []),
          ...(inspectorId
            ? [{ participants: { some: { userId: inspectorId } } }]
            : []),
        ],
      },
      select: {
        status: true,
        discipline: true,
        project: { select: { id: true, name: true, code: true } },
        participants: {
          select: {
            user: {
              select: { id: true, name: true, mobile: true, role: true },
            },
          },
        },
      },
    }),
  ]);

  const byAgency: Partial<Record<MissionAgency, number>> = {};
  const missionByStatus: Partial<Record<FieldMissionStatus, number>> = {};
  const byDiscipline: Partial<Record<VisitDiscipline, number>> = {};
  const projectMap = new Map<
    string,
    {
      projectId: string;
      projectName: string;
      projectCode: string | null;
      total: number;
      byStatus: Partial<Record<SiteVisitStatus, number>>;
    }
  >();
  const workloadMap = new Map<string, InspectorWorkloadRow>();

  function inspectorRow(user: {
    id: string;
    name: string | null;
    mobile: string;
    role: string;
  }) {
    if (user.role !== "FIELD_INSPECTOR") return null;
    if (actor.role === "FIELD_INSPECTOR" && user.id !== actor.id) return null;
    const existing = workloadMap.get(user.id);
    if (existing) return existing;
    const created: InspectorWorkloadRow = {
      inspectorId: user.id,
      inspectorName: user.name ?? user.mobile,
      missionCount: 0,
      siteVisitCount: 0,
      openSiteVisitCount: 0,
    };
    workloadMap.set(user.id, created);
    return created;
  }

  for (const mission of missions) {
    incrementRecord(byAgency, mission.agency);
    incrementRecord(missionByStatus, mission.status);
    for (const { user } of mission.participants) {
      const row = inspectorRow(user);
      if (row) row.missionCount += 1;
    }
  }

  for (const visit of siteVisits) {
    incrementRecord(byDiscipline, visit.discipline);
    const project = projectMap.get(visit.project.id) ?? {
      projectId: visit.project.id,
      projectName: visit.project.name,
      projectCode: visit.project.code,
      total: 0,
      byStatus: {},
    };
    project.total += 1;
    incrementRecord(project.byStatus, visit.status);
    projectMap.set(visit.project.id, project);

    for (const { user } of visit.participants) {
      const row = inspectorRow(user);
      if (!row) continue;
      row.siteVisitCount += 1;
      if (!["CLOSED", "CANCELLED"].includes(visit.status)) {
        row.openSiteVisitCount += 1;
      }
    }
  }

  return {
    filters,
    range,
    byAgency,
    missionByStatus,
    byDiscipline,
    projects: [...projectMap.values()].sort((a, b) => b.total - a.total),
    inspectorWorkload: [...workloadMap.values()].sort(
      (a, b) =>
        b.missionCount +
        b.siteVisitCount -
        (a.missionCount + a.siteVisitCount),
    ),
  };
}
