import type {
  AuditEvent,
  AuditModule,
  AuditSensitivity,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  auditActorName,
  buildAuditSummary,
  type AuditEntityType,
} from "./dto";

export type AuditDbClient =
  | Prisma.TransactionClient
  | typeof prisma;

export type AppendAuditEventInput = {
  module: AuditModule;
  eventType: string;
  entityType: AuditEntityType | string;
  entityId: string;
  actorId?: string | null;
  /** Pre-resolved display name; looked up from actorId when omitted. */
  actorName?: string | null;
  occurredAt: Date;
  summary?: string;
  searchText?: string | null;
  metadata?: Prisma.InputJsonValue;
  sensitivity?: AuditSensitivity;
};

function buildSearchText(parts: Array<string | null | undefined>): string {
  return parts
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("fa-IR");
}

async function writeAuditEvent(
  db: Prisma.TransactionClient,
  input: AppendAuditEventInput,
): Promise<AuditEvent> {
  let actorName = input.actorName?.trim() || null;
  if (!actorName && input.actorId) {
    const actor = await db.user.findUnique({
      where: { id: input.actorId },
      select: { name: true },
    });
    actorName = auditActorName(input.actorId, actor);
  } else if (!actorName) {
    actorName = auditActorName(input.actorId ?? null, null);
  }

  const summary =
    input.summary ??
    buildAuditSummary(
      input.entityType as AuditEntityType,
      input.eventType,
    );

  const searchText =
    input.searchText ??
    buildSearchText([
      input.module,
      input.eventType,
      input.entityType,
      input.entityId,
      actorName,
      summary,
    ]);

  return db.auditEvent.create({
    data: {
      module: input.module,
      eventType: input.eventType,
      entityType: input.entityType,
      entityId: input.entityId,
      actorId: input.actorId ?? null,
      actorName,
      occurredAt: input.occurredAt,
      summary,
      searchText,
      metadata: input.metadata ?? undefined,
      sensitivity: input.sensitivity ?? "INTERNAL",
    },
  });
}

/**
 * Append one global ledger row. Callers that already hold a transaction must
 * pass that client so domain + audit writes stay atomic (ADR-028).
 */
export async function appendAuditEvent(
  db: AuditDbClient,
  input: AppendAuditEventInput,
): Promise<AuditEvent> {
  if (db === prisma) {
    return prisma.$transaction((tx) => writeAuditEvent(tx, input));
  }
  return writeAuditEvent(db, input);
}
