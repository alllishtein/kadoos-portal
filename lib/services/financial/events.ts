import type {
  Prisma,
  TransactionEvent,
  TransactionEventType,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function writeTransactionEvent(
  db: Prisma.TransactionClient,
  input: {
    transactionId: string;
    actorId: string | null;
    type: TransactionEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<TransactionEvent> {
  const event = await db.transactionEvent.create({
    data: {
      transactionId: input.transactionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "FINANCE",
    eventType: event.type,
    entityType: "Transaction",
    entityId: event.transactionId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

export async function appendTransactionEvent(
  db: DbClient,
  input: {
    transactionId: string;
    actorId: string | null;
    type: TransactionEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<TransactionEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeTransactionEvent(tx, input));
  }
  return writeTransactionEvent(db, input);
}

export async function listTransactionEvents(db: DbClient, transactionId: string) {
  return db.transactionEvent.findMany({
    where: { transactionId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  });
}
