import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  ticketWhereForRole,
  type Actor,
} from "@/lib/services/crm/visibility";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";
import {
  SEARCH_PER_DOMAIN_CAP,
  scoreHit,
  snippet,
  type SearchHit,
} from "../dto";
import { canSearchTickets } from "../permissions";

export async function searchTickets(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchTickets(actor.role)) return [];

  const visibility = await ticketWhereForRole(actor);
  const where: Prisma.TicketWhereInput = {
    AND: [
      visibility,
      {
        OR: [
          { subject: { contains: q, mode: "insensitive" } },
          { id: { contains: q, mode: "insensitive" } },
          { createdBy: { name: { contains: q, mode: "insensitive" } } },
        ],
      },
    ],
  };

  const rows = await prisma.ticket.findMany({
    where,
    select: {
      id: true,
      subject: true,
      status: true,
      updatedAt: true,
      createdBy: { select: { name: true } },
      department: { select: { nameFa: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: SEARCH_PER_DOMAIN_CAP,
  });

  return rows.map((row) => ({
    id: row.id,
    type: "TICKET" as const,
    title: row.subject,
    subtitle: `${TICKET_STATUS_LABELS_FA[row.status]} · ${row.department.nameFa}`,
    description: snippet(
      [row.createdBy.name, row.id.slice(0, 8)].filter(Boolean).join(" · "),
    ),
    href: `/tickets/${row.id}`,
    score: scoreHit("TICKET", q, row.subject, [
      row.id,
      row.createdBy.name ?? undefined,
    ]),
  }));
}
