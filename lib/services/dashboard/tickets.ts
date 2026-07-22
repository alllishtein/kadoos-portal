import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { ticketWhereForRole } from "@/lib/services/crm/visibility";
import { TicketServiceError } from "@/lib/services/tickets/errors";
import {
  getPersianDateParts,
  getPersianMonthBounds,
} from "@/lib/utils/persian-date";
import { hasTicketWidgetAccess } from "./permissions";

export const TICKET_OVERDUE_AFTER_DAYS = 7;

export type DashboardTicketOverview =
  | {
      mode: "admin";
      totalTickets: number;
      openTickets: number;
      overdueTickets: number;
      createdThisMonth: number;
    }
  | {
      mode: "agent";
      myTickets: number;
      assignedTickets: number;
      overdueAssignedTickets: number;
    };

function scoped(
  visibility: Prisma.TicketWhereInput,
  filter: Prisma.TicketWhereInput,
): Prisma.TicketWhereInput {
  return { AND: [visibility, filter] };
}

export function overdueTicketWhere(
  now = new Date(),
): Prisma.TicketWhereInput {
  const cutoff = new Date(
    now.getTime() - TICKET_OVERDUE_AFTER_DAYS * 24 * 60 * 60 * 1000,
  );
  return {
    status: { not: "CLOSED" },
    createdAt: { lt: cutoff },
  };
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
          where: scoped(visibility, overdueTicketWhere(now)),
        }),
        prisma.ticket.count({
          where: scoped(visibility, {
            createdAt: { gte: month.from, lte: month.to },
          }),
        }),
      ]);

    return {
      mode: "admin",
      totalTickets,
      openTickets,
      overdueTickets,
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
          AND: [{ assignedToId: actor.id }, overdueTicketWhere(now)],
        }),
      }),
    ]);

  return {
    mode: "agent",
    myTickets,
    assignedTickets,
    overdueAssignedTickets,
  };
}
