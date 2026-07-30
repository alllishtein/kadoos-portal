import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { ticketWhereForRole } from "@/lib/services/crm/visibility";
import { TicketServiceError } from "@/lib/services/tickets/errors";
import { computeTicketSlaBucket } from "@/lib/services/tickets/sla";
import {
  getPersianDateParts,
  getPersianMonthBounds,
} from "@/lib/utils/persian-date";
import { hasTicketWidgetAccess } from "./permissions";

export type DashboardTicketOverview =
  | {
      mode: "admin";
      totalTickets: number;
      openTickets: number;
      /** Non-closed tickets with dueAt in the past (ADR-044). */
      overdueTickets: number;
      /** Non-closed tickets in at-risk SLA window (ADR-044). */
      atRiskTickets: number;
      createdThisMonth: number;
    }
  | {
      mode: "agent";
      myTickets: number;
      assignedTickets: number;
      overdueAssignedTickets: number;
      atRiskAssignedTickets: number;
    };

function scoped(
  visibility: Prisma.TicketWhereInput,
  filter: Prisma.TicketWhereInput,
): Prisma.TicketWhereInput {
  return { AND: [visibility, filter] };
}

/** True breached: non-closed, dueAt set and dueAt ≤ now (excludes un-SLA'd). */
export function breachedTicketWhere(
  now = new Date(),
): Prisma.TicketWhereInput {
  return {
    status: { not: "CLOSED" },
    dueAt: { not: null, lte: now },
  };
}

/** Candidates that may be at-risk (future dueAt); refine with computeTicketSlaBucket. */
export function atRiskCandidateWhere(
  now = new Date(),
): Prisma.TicketWhereInput {
  return {
    status: { not: "CLOSED" },
    dueAt: { not: null, gt: now },
  };
}

async function countAtRisk(
  visibility: Prisma.TicketWhereInput,
  extra: Prisma.TicketWhereInput | undefined,
  now: Date,
): Promise<number> {
  const where = extra
    ? scoped(visibility, { AND: [atRiskCandidateWhere(now), extra] })
    : scoped(visibility, atRiskCandidateWhere(now));

  const rows = await prisma.ticket.findMany({
    where,
    select: { dueAt: true, createdAt: true, status: true },
  });

  return rows.filter(
    (row) =>
      computeTicketSlaBucket(
        {
          dueAt: row.dueAt,
          createdAt: row.createdAt,
          status: row.status,
        },
        now,
      ) === "at_risk",
  ).length;
}

export async function getDashboardTicketOverview(
  actor: Actor,
): Promise<DashboardTicketOverview> {
  if (!(await hasTicketWidgetAccess(actor))) {
    throw new TicketServiceError("Forbidden", "FORBIDDEN");
  }

  const visibility = await ticketWhereForRole(actor);
  const now = new Date();
  const persian = getPersianDateParts(now);
  const month = getPersianMonthBounds(persian.year, persian.month);

  // SUPER_ADMIN / COLLABORATING_ENGINEER: aggregates within visibility scope.
  if (
    actor.role === "SUPER_ADMIN" ||
    actor.role === "COLLABORATING_ENGINEER"
  ) {
    const [totalTickets, openTickets, overdueTickets, createdThisMonth] =
      await prisma.$transaction([
        prisma.ticket.count({ where: visibility }),
        prisma.ticket.count({
          where: scoped(visibility, { status: "OPEN" }),
        }),
        prisma.ticket.count({
          where: scoped(visibility, breachedTicketWhere(now)),
        }),
        prisma.ticket.count({
          where: scoped(visibility, {
            createdAt: { gte: month.from, lte: month.to },
          }),
        }),
      ]);

    const atRiskTickets = await countAtRisk(visibility, undefined, now);

    return {
      mode: "admin",
      totalTickets,
      openTickets,
      overdueTickets,
      atRiskTickets,
      createdThisMonth,
    };
  }

  const [myTickets, assignedTickets, overdueAssignedTickets] =
    await prisma.$transaction([
      prisma.ticket.count({
        where: scoped(visibility, { createdById: actor.id }),
      }),
      prisma.ticket.count({
        where: scoped(visibility, { assignedToId: actor.id }),
      }),
      prisma.ticket.count({
        where: scoped(visibility, {
          AND: [{ assignedToId: actor.id }, breachedTicketWhere(now)],
        }),
      }),
    ]);

  const atRiskAssignedTickets = await countAtRisk(
    visibility,
    { assignedToId: actor.id },
    now,
  );

  return {
    mode: "agent",
    myTickets,
    assignedTickets,
    overdueAssignedTickets,
    atRiskAssignedTickets,
  };
}
