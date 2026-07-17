import type { Prisma, TicketEvent, TicketEventType } from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import { prisma } from "@/lib/db/prisma";

export type DbClient = Prisma.TransactionClient | typeof prisma;

export type AppendEventInput = {
  ticketId: string;
  type: TicketEventType;
  actorId?: string | null;
  meta?: Prisma.InputJsonValue;
};

async function writeTicketEvent(
  db: Prisma.TransactionClient,
  input: AppendEventInput,
): Promise<TicketEvent> {
  const event = await db.ticketEvent.create({
    data: {
      ticketId: input.ticketId,
      type: input.type,
      actorId: input.actorId ?? null,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "TICKETS",
    eventType: event.type,
    entityType: "Ticket",
    entityId: event.ticketId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

export async function createTicketEvent(
  db: DbClient,
  input: AppendEventInput,
): Promise<TicketEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeTicketEvent(tx, input));
  }
  return writeTicketEvent(db, input);
}

export async function listTicketEvents(db: DbClient, ticketId: string) {
  return db.ticketEvent.findMany({
    where: { ticketId },
    orderBy: { createdAt: "asc" },
    include: {
      actor: {
        select: { id: true, name: true, mobile: true, role: true },
      },
    },
  });
}
