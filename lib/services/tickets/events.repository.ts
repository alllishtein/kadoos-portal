import type { Prisma, TicketEventType } from "@prisma/client";

export type DbClient = Prisma.TransactionClient;

export type AppendEventInput = {
  ticketId: string;
  type: TicketEventType;
  actorId?: string | null;
  meta?: Prisma.InputJsonValue;
};

export async function createTicketEvent(
  db: DbClient,
  input: AppendEventInput,
) {
  return db.ticketEvent.create({
    data: {
      ticketId: input.ticketId,
      type: input.type,
      actorId: input.actorId ?? null,
      meta: input.meta ?? undefined,
    },
  });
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
