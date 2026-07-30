import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  appendEscalated,
  appendSlaAtRisk,
  appendSlaBreached,
} from "@/lib/services/tickets/events";
import {
  notifyTicketSlaAtRisk,
  notifyTicketSlaBreached,
  resolveSlaEscalationRecipientIds,
} from "@/lib/services/tickets/notify";
import { computeTicketSlaBucket } from "@/lib/services/tickets/sla";

export type SlaSweepStats = {
  scannedAtRisk: number;
  atRiskNotified: number;
  atRiskSkipped: number;
  scannedBreached: number;
  breachedEscalated: number;
  breachedSkipped: number;
};

const DEFAULT_BATCH = 100;

/**
 * Idempotent SLA sweep (ADR-044):
 * - At-risk: emit once (TicketEvent SLA_AT_RISK is the idempotency key)
 * - Breached: set slaBreachedAt once, timeline SLA_BREACHED + ESCALATED, notify
 */
export async function processTicketSlaSweep(options?: {
  batchSize?: number;
  now?: Date;
}): Promise<SlaSweepStats> {
  const now = options?.now ?? new Date();
  const batchSize = Math.min(
    Math.max(options?.batchSize ?? DEFAULT_BATCH, 1),
    500,
  );

  const stats: SlaSweepStats = {
    scannedAtRisk: 0,
    atRiskNotified: 0,
    atRiskSkipped: 0,
    scannedBreached: 0,
    breachedEscalated: 0,
    breachedSkipped: 0,
  };

  const openWithDue: Prisma.TicketWhereInput = {
    status: { not: "CLOSED" },
    dueAt: { not: null },
  };

  // --- Breached (dueAt ≤ now, not yet stamped) ---
  const breachCandidates = await prisma.ticket.findMany({
    where: {
      AND: [
        openWithDue,
        { dueAt: { lte: now } },
        { slaBreachedAt: null },
      ],
    },
    take: batchSize,
    orderBy: { dueAt: "asc" },
    select: {
      id: true,
      subject: true,
      createdById: true,
      assignedToId: true,
      departmentId: true,
      dueAt: true,
      createdAt: true,
      status: true,
    },
  });

  stats.scannedBreached = breachCandidates.length;

  for (const ticket of breachCandidates) {
    const stamped = await prisma.$transaction(async (tx) => {
      const updated = await tx.ticket.updateMany({
        where: { id: ticket.id, slaBreachedAt: null },
        data: { slaBreachedAt: now },
      });
      if (updated.count === 0) return false;

      await appendSlaBreached(tx, {
        ticketId: ticket.id,
        meta: { dueAt: ticket.dueAt?.toISOString() ?? null },
      });
      await appendEscalated(tx, {
        ticketId: ticket.id,
        meta: { reason: "SLA_BREACHED" },
      });
      return true;
    });

    if (!stamped) {
      stats.breachedSkipped += 1;
      continue;
    }

    const recipients = await resolveSlaEscalationRecipientIds(
      ticket.departmentId,
    );
    notifyTicketSlaBreached(ticket, recipients);
    stats.breachedEscalated += 1;
  }

  // --- At-risk (open, future dueAt, remaining < 20%) ---
  const atRiskPool = await prisma.ticket.findMany({
    where: {
      AND: [openWithDue, { dueAt: { gt: now } }],
    },
    take: batchSize * 3,
    orderBy: { dueAt: "asc" },
    select: {
      id: true,
      subject: true,
      createdById: true,
      assignedToId: true,
      departmentId: true,
      dueAt: true,
      createdAt: true,
      status: true,
    },
  });

  const atRiskTickets = atRiskPool
    .filter(
      (row) =>
        computeTicketSlaBucket(
          {
            dueAt: row.dueAt,
            createdAt: row.createdAt,
            status: row.status,
          },
          now,
        ) === "at_risk",
    )
    .slice(0, batchSize);

  stats.scannedAtRisk = atRiskTickets.length;

  for (const ticket of atRiskTickets) {
    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.ticketEvent.findFirst({
        where: { ticketId: ticket.id, type: "SLA_AT_RISK" },
        select: { id: true },
      });
      if (existing) return false;

      await appendSlaAtRisk(tx, {
        ticketId: ticket.id,
        meta: { dueAt: ticket.dueAt?.toISOString() ?? null },
      });
      return true;
    });

    if (!created) {
      stats.atRiskSkipped += 1;
      continue;
    }

    const recipients = await resolveSlaEscalationRecipientIds(
      ticket.departmentId,
    );
    notifyTicketSlaAtRisk(ticket, recipients);
    stats.atRiskNotified += 1;
  }

  return stats;
}
