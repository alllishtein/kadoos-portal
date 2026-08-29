import type { Prisma } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import {
  MISSION_AGENCY_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";
import {
  TICKET_PRIORITY_LABELS_FA,
  TICKET_STATUS_LABELS_FA,
} from "@/lib/constants/tickets";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { ticketWhereForRole } from "@/lib/services/crm/visibility";
import { getOperationsReadScope } from "@/lib/services/operations/calendar/permissions";
import {
  hasMissionAccess,
  hasSiteVisitAccess,
} from "@/lib/services/operations/permissions";
import { overdueMissionWhere } from "@/lib/services/operations/reports/overdue";

const MY_DAY_LIMIT = 5;

export type MyDayItem = {
  id: string;
  title: string;
  subtitle: string | null;
  href: string;
  tone: "default" | "warning";
};

export type MyDaySnapshot = {
  assignedTickets: MyDayItem[];
  todaySiteVisits: MyDayItem[];
  overdueMissions: MyDayItem[];
  sections: {
    tickets: boolean;
    siteVisits: boolean;
    missions: boolean;
  };
};

function startOfLocalDay(d = new Date()) {
  const value = new Date(d);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfLocalDay(d = new Date()) {
  const value = new Date(d);
  value.setHours(23, 59, 59, 999);
  return value;
}

function formatTimeLabel(date: Date | null) {
  if (!date) return null;
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function scoped(
  visibility: Prisma.TicketWhereInput,
  filter: Prisma.TicketWhereInput,
): Prisma.TicketWhereInput {
  return { AND: [visibility, filter] };
}

async function hasTicketReadAccess(actor: Actor) {
  return (
    (await hasPermission(actor, "tickets.read_all")) ||
    (await hasPermission(actor, "tickets.read_dept")) ||
    (await hasPermission(actor, "tickets.read_own"))
  );
}

async function loadAssignedTickets(actor: Actor, now: Date): Promise<MyDayItem[]> {
  const visibility = await ticketWhereForRole(actor);
  const rows = await prisma.ticket.findMany({
    where: scoped(visibility, {
      assignedToId: actor.id,
      status: { not: "CLOSED" },
    }),
    orderBy: [{ priority: "desc" }, { dueAt: "asc" }, { updatedAt: "desc" }],
    take: MY_DAY_LIMIT,
    select: {
      id: true,
      subject: true,
      status: true,
      priority: true,
      dueAt: true,
    },
  });

  return rows.map((row) => {
    const parts = [
      TICKET_STATUS_LABELS_FA[row.status],
      TICKET_PRIORITY_LABELS_FA[row.priority],
    ];
    if (row.dueAt) {
      parts.push(
        row.dueAt < now ? "سررسید گذشته" : `سررسید ${formatTimeLabel(row.dueAt)}`,
      );
    }

    return {
      id: row.id,
      title: row.subject,
      subtitle: parts.join(" · "),
      href: `/tickets/${row.id}`,
      tone:
        row.dueAt && row.dueAt < now && row.priority !== "LOW"
          ? "warning"
          : row.priority === "URGENT" || row.priority === "HIGH"
            ? "warning"
            : "default",
    };
  });
}

async function loadTodaySiteVisits(actor: Actor): Promise<MyDayItem[]> {
  const scope = await getOperationsReadScope(actor);
  if (
    !scope.includeMissions &&
    scope.assignedProjectIds != null &&
    scope.assignedProjectIds.length === 0
  ) {
    return [];
  }

  const now = new Date();
  const rows = await prisma.siteVisit.findMany({
    where: {
      AND: [
        scope.siteVisitWhere,
        {
          status: { in: ["SCHEDULED", "IN_PROGRESS"] },
          scheduledAt: {
            gte: startOfLocalDay(now),
            lte: endOfLocalDay(now),
          },
          OR: [
            { createdById: actor.id },
            { participants: { some: { userId: actor.id } } },
          ],
        },
      ],
    },
    orderBy: { scheduledAt: "asc" },
    take: MY_DAY_LIMIT,
    select: {
      id: true,
      discipline: true,
      disciplines: true,
      scheduledAt: true,
      project: { select: { name: true, code: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.project.name,
    subtitle: [
      row.project.code,
      (row.disciplines?.length ? row.disciplines : [row.discipline])
        .map((d) => VISIT_DISCIPLINE_LABELS_FA[d])
        .join(" · "),
      formatTimeLabel(row.scheduledAt),
    ]
      .filter(Boolean)
      .join(" · "),
    href: `/admin/site-visits/${row.id}`,
    tone: "default",
  }));
}

async function loadOverdueMissions(actor: Actor, now: Date): Promise<MyDayItem[]> {
  const rows = await prisma.fieldMission.findMany({
    where: {
      AND: [
        overdueMissionWhere(now),
        {
          OR: [
            { createdById: actor.id },
            { participants: { some: { userId: actor.id } } },
          ],
        },
      ],
    },
    orderBy: { scheduledAt: "asc" },
    take: MY_DAY_LIMIT,
    select: {
      id: true,
      agency: true,
      scheduledAt: true,
      companyLabel: true,
      company: { select: { name: true } },
    },
  });

  return rows.map((row) => {
    const companyName = row.company?.name ?? row.companyLabel ?? "بدون شرکت";
    const overdueDays = row.scheduledAt
      ? Math.max(
          1,
          Math.floor(
            (now.getTime() - row.scheduledAt.getTime()) / 86_400_000,
          ),
        )
      : null;

    return {
      id: row.id,
      title: companyName,
      subtitle: [
        MISSION_AGENCY_LABELS_FA[row.agency],
        overdueDays != null ? `${overdueDays} روز تأخیر` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      href: `/admin/missions/${row.id}`,
      tone: "warning",
    };
  });
}

export async function getMyDaySnapshot(actor: Actor): Promise<MyDaySnapshot | null> {
  const [canTickets, canVisits, canMissions] = await Promise.all([
    hasTicketReadAccess(actor),
    hasSiteVisitAccess(actor),
    hasMissionAccess(actor),
  ]);

  if (!canTickets && !canVisits && !canMissions) {
    return null;
  }

  const now = new Date();
  const [assignedTickets, todaySiteVisits, overdueMissions] = await Promise.all([
    canTickets ? loadAssignedTickets(actor, now) : Promise.resolve([]),
    canVisits ? loadTodaySiteVisits(actor) : Promise.resolve([]),
    canMissions ? loadOverdueMissions(actor, now) : Promise.resolve([]),
  ]);

  return {
    assignedTickets,
    todaySiteVisits,
    overdueMissions,
    sections: {
      tickets: canTickets,
      siteVisits: canVisits,
      missions: canMissions,
    },
  };
}
