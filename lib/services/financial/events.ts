import type { Prisma, TransactionEventType } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export async function appendTransactionEvent(
  db: DbClient,
  input: {
    transactionId: string;
    actorId: string | null;
    type: TransactionEventType;
    meta?: Prisma.InputJsonValue;
  },
) {
  return db.transactionEvent.create({
    data: {
      transactionId: input.transactionId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });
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
