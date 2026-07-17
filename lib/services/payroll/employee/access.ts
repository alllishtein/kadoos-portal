import type {
  PayrollAccessEvent,
  Prisma,
} from "@prisma/client";

import { appendAuditEvent } from "@/lib/services/audit/events";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { prisma } from "@/lib/db/prisma";

async function resolveRunId(
  db: Prisma.TransactionClient,
  lineId: string,
  runId?: string,
): Promise<string | null> {
  if (runId) return runId;
  const line = await db.payrollLine.findUnique({
    where: { id: lineId },
    select: { runId: true },
  });
  return line?.runId ?? null;
}

async function writePayslipViewed(
  db: Prisma.TransactionClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
    runId?: string;
  },
): Promise<PayrollAccessEvent> {
  const meta: Prisma.InputJsonValue | undefined = input.source
    ? { source: input.source }
    : undefined;

  const event = await db.payrollAccessEvent.create({
    data: {
      lineId: input.lineId,
      actorId: input.actorId,
      type: "PAYSLIP_VIEWED",
      ...(meta ? { meta } : {}),
    },
  });

  const runId = await resolveRunId(db, input.lineId, input.runId);
  await appendAuditEvent(db, {
    module: "PAYROLL",
    eventType: event.type,
    entityType: "PayrollLine",
    entityId: event.lineId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: {
      domainEventId: event.id,
      ...(runId ? { runId } : {}),
    },
    sensitivity: "SENSITIVE",
  });

  return event;
}

async function writePayslipDownloaded(
  db: Prisma.TransactionClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
    meta?: Prisma.InputJsonValue;
    runId?: string;
  },
): Promise<PayrollAccessEvent> {
  const meta: Prisma.InputJsonValue = {
    ...(input.source ? { source: input.source } : {}),
    ...(input.meta && typeof input.meta === "object" && !Array.isArray(input.meta)
      ? (input.meta as Record<string, Prisma.InputJsonValue>)
      : {}),
  };

  const event = await db.payrollAccessEvent.create({
    data: {
      lineId: input.lineId,
      actorId: input.actorId,
      type: "PAYSLIP_DOWNLOADED",
      meta: Object.keys(meta).length > 0 ? meta : undefined,
    },
  });

  const runId = await resolveRunId(db, input.lineId, input.runId);
  await appendAuditEvent(db, {
    module: "PAYROLL",
    eventType: event.type,
    entityType: "PayrollLine",
    entityId: event.lineId,
    actorId: event.actorId,
    occurredAt: event.createdAt,
    metadata: {
      domainEventId: event.id,
      ...(runId ? { runId } : {}),
    },
    sensitivity: "SENSITIVE",
  });

  return event;
}

/** Append a light audit event after an authorized employee detail read. */
export async function recordPayslipViewed(
  db: DbClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
    runId?: string;
  },
): Promise<PayrollAccessEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writePayslipViewed(tx, input));
  }
  return writePayslipViewed(db, input);
}

/** Append audit after an authorized payslip PDF download. */
export async function recordPayslipDownloaded(
  db: DbClient,
  input: {
    lineId: string;
    actorId: string;
    source?: "API" | "PAGE" | "ACTION";
    meta?: Prisma.InputJsonValue;
    runId?: string;
  },
): Promise<PayrollAccessEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writePayslipDownloaded(tx, input));
  }
  return writePayslipDownloaded(db, input);
}
