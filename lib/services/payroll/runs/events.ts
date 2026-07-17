import type {
  PayrollRunEvent,
  PayrollRunEventType,
  Prisma,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function writePayrollRunEvent(
  db: Prisma.TransactionClient,
  input: {
    runId: string;
    actorId: string | null;
    type: PayrollRunEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<PayrollRunEvent> {
  const event = await db.payrollRunEvent.create({
    data: {
      runId: input.runId,
      actorId: input.actorId,
      type: input.type,
      meta: input.meta ?? undefined,
    },
  });

  await appendAuditEvent(db, {
    module: "PAYROLL",
    eventType: event.type,
    entityType: "PayrollRun",
    entityId: event.runId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: { domainEventId: event.id },
    sensitivity: "INTERNAL",
  });

  return event;
}

/** Domain PayrollRunEvent + AuditEvent dual-write in the same transaction. */
export async function appendPayrollRunEvent(
  db: DbClient,
  input: {
    runId: string;
    actorId: string | null;
    type: PayrollRunEventType;
    meta?: Prisma.InputJsonValue;
  },
): Promise<PayrollRunEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writePayrollRunEvent(tx, input));
  }
  return writePayrollRunEvent(db, input);
}
