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
import {
  missionToCalendarEvent,
  siteVisitToCalendarEvent,
} from "./events";
import {
  assertOperationsReadAccess,
  getOperationsReadScope,
} from "./permissions";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    schema.optional(),
  );

const calendarQuerySchema = z.object({
  from: optional(z.string()),
  to: optional(z.string()),
  year: optional(z.coerce.number().int().min(1300).max(1600)),
  month: optional(z.coerce.number().int().min(1).max(12)),
  inspectorId: optional(z.string().cuid()),
  projectId: optional(z.string().cuid()),
  status: optional(z.string().trim()),
  kind: optional(z.enum(["MISSION", "SITE_VISIT"])),
});

export type OperationsCalendarFilters = z.infer<typeof calendarQuerySchema>;

function parseDate(value: string, endOfDay: boolean): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new OperationsServiceError("Invalid calendar date", "VALIDATION");
  }
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}

function resolveRange(filters: OperationsCalendarFilters) {
  if (filters.from || filters.to) {
    if (!filters.from || !filters.to) {
      throw new OperationsServiceError(
        "Both from and to are required",
        "VALIDATION",
      );
    }
    const from = parseDate(filters.from, false);
    const to = parseDate(filters.to, true);
    if (to < from || to.getTime() - from.getTime() > 62 * 86_400_000) {
      throw new OperationsServiceError("Invalid calendar range", "VALIDATION");
    }
    return { from, to };
  }

  const nowParts = getPersianDateParts(new Date());
  const year = filters.year ?? nowParts.year;
  const month = filters.month ?? nowParts.month;
  return getPersianMonthBounds(year, month);
}

function isMissionStatus(
  status: string | undefined,
): status is FieldMissionStatus {
  return Boolean(
    status &&
      Object.values(FieldMissionStatus).includes(status as FieldMissionStatus),
  );
}

function isSiteVisitStatus(
  status: string | undefined,
): status is SiteVisitStatus {
  return Boolean(
    status &&
      Object.values(SiteVisitStatus).includes(status as SiteVisitStatus),
  );
}

export async function getOperationsCalendar(
  actor: Actor,
  raw: unknown,
) {
  const parsed = calendarQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid calendar filters", "VALIDATION");
  }

  const filters = parsed.data;
  const range = resolveRange(filters);
  const scope = await getOperationsReadScope(actor);
  const includeMissions =
    scope.includeMissions &&
    filters.kind !== "SITE_VISIT" &&
    (!filters.status || isMissionStatus(filters.status));
  const includeVisits =
    filters.kind !== "MISSION" &&
    (!filters.status || isSiteVisitStatus(filters.status));

  const missionWhere: Prisma.FieldMissionWhereInput = {
    scheduledAt: { gte: range.from, lte: range.to },
    ...(isMissionStatus(filters.status) ? { status: filters.status } : {}),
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
  if (isSiteVisitStatus(filters.status)) {
    visitAnd.push({ status: filters.status });
  }

  const [missions, siteVisits, unscheduledMissions] = await Promise.all([
    includeMissions
      ? prisma.fieldMission.findMany({
          where: missionWhere,
          orderBy: { scheduledAt: "asc" },
          select: {
            id: true,
            agency: true,
            status: true,
            scheduledAt: true,
            companyLabel: true,
            company: { select: { name: true } },
            participants: {
              select: { user: { select: { name: true, mobile: true } } },
            },
          },
        })
      : Promise.resolve([]),
    includeVisits
      ? prisma.siteVisit.findMany({
          where: { AND: visitAnd },
          orderBy: { scheduledAt: "asc" },
          select: {
            id: true,
            projectId: true,
            discipline: true,
            disciplines: true,
            status: true,
            scheduledAt: true,
            project: { select: { name: true } },
            participants: {
              select: { user: { select: { name: true, mobile: true } } },
            },
          },
        })
      : Promise.resolve([]),
    includeMissions
      ? prisma.fieldMission.findMany({
          where: {
            scheduledAt: null,
            status: isMissionStatus(filters.status)
              ? filters.status
              : { in: ["DRAFT", "SCHEDULED", "IN_PROGRESS"] },
            ...(filters.inspectorId
              ? { participants: { some: { userId: filters.inspectorId } } }
              : {}),
          },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: {
            id: true,
            agency: true,
            status: true,
            companyLabel: true,
            company: { select: { name: true } },
            createdAt: true,
          },
        })
      : Promise.resolve([]),
  ]);

  return {
    filters,
    range,
    events: [
      ...missions
        .filter((mission) => Boolean(mission.scheduledAt))
        .map((mission) =>
          missionToCalendarEvent({
            ...mission,
            scheduledAt: mission.scheduledAt!,
          }),
        ),
      ...siteVisits
        .filter((visit) => Boolean(visit.scheduledAt))
        .map((visit) =>
          siteVisitToCalendarEvent({
            ...visit,
            scheduledAt: visit.scheduledAt!,
          }),
        ),
    ].sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime()),
    unscheduledMissions,
  };
}

export async function listOperationsCalendarOptions(actor: Actor) {
  await assertOperationsReadAccess(actor);
  const scope = await getOperationsReadScope(actor);
  const projectWhere: Prisma.ProjectWhereInput = {
    isActive: true,
    ...(scope.assignedProjectIds
      ? { id: { in: scope.assignedProjectIds } }
      : {}),
  };

  const [projects, inspectors] = await Promise.all([
    prisma.project.findMany({
      where: projectWhere,
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.user.findMany({
      where: {
        isActive: true,
        role: "FIELD_INSPECTOR",
        ...(actor.role === "FIELD_INSPECTOR" ? { id: actor.id } : {}),
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, mobile: true },
    }),
  ]);
  return { projects, inspectors };
}
