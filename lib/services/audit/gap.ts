import type { Prisma } from "@prisma/client";

import { appendAuditEvent, type AuditDbClient } from "./events";
import {
  buildAuditSummary,
  type AuditEntityType,
} from "./dto";

type GapAuditInput = {
  module: "USER_ADMIN" | "CRM_ADMIN" | "NOTIFICATIONS" | "WEBSITE";
  eventType: string;
  entityType: AuditEntityType;
  entityId: string;
  actorId: string;
  metadata?: Prisma.InputJsonValue;
  sensitivity?: "PUBLIC" | "INTERNAL" | "SENSITIVE";
  occurredAt?: Date;
};

/** Fail-closed append for M3 gap domains (no domain *Event parent). */
export async function appendGapAuditEvent(
  db: AuditDbClient,
  input: GapAuditInput,
) {
  const occurredAt = input.occurredAt ?? new Date();
  return appendAuditEvent(db, {
    module: input.module,
    eventType: input.eventType,
    entityType: input.entityType,
    entityId: input.entityId,
    actorId: input.actorId,
    occurredAt,
    summary: buildAuditSummary(input.entityType, input.eventType),
    metadata: input.metadata,
    sensitivity:
      input.sensitivity ??
      (input.module === "USER_ADMIN" ? "SENSITIVE" : "INTERNAL"),
  });
}
