import type { AuditSensitivity } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import {
  AUDIT_MODULE_LABELS_FA,
  buildAuditHref,
  type AuditEntityType,
  type AuditModule,
} from "./dto";
import { assertAuditAdmin, AuditServiceError } from "./permissions";

export type AuditEventDetail = {
  id: string;
  module: AuditModule;
  moduleLabel: string;
  eventType: string;
  entityType: AuditEntityType | string;
  entityId: string;
  entityHref: string;
  actorId: string | null;
  actorName: string;
  occurredAt: Date;
  summary: string;
  sensitivity: AuditSensitivity;
  sensitivityLabel: string;
  metadataPreview: Array<{ key: string; value: string }> | null;
  metadataHidden: boolean;
};

const SENSITIVITY_LABELS_FA: Record<AuditSensitivity, string> = {
  PUBLIC: "عمومی",
  INTERNAL: "داخلی",
  SENSITIVE: "حساس",
};

function formatMetadataPreview(
  metadata: unknown,
  sensitivity: AuditSensitivity,
): { preview: Array<{ key: string; value: string }> | null; hidden: boolean } {
  if (sensitivity === "SENSITIVE") {
    return { preview: null, hidden: true };
  }
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return { preview: null, hidden: false };
  }
  const entries = Object.entries(metadata as Record<string, unknown>)
    .slice(0, 12)
    .map(([key, value]) => ({
      key,
      value:
        typeof value === "string"
          ? value
          : typeof value === "number" || typeof value === "boolean"
            ? String(value)
            : JSON.stringify(value),
    }));
  return { preview: entries.length > 0 ? entries : null, hidden: false };
}

export async function getAuditEventDetail(
  actor: Actor,
  id: string,
): Promise<AuditEventDetail> {
  await assertAuditAdmin(actor);

  const row = await prisma.auditEvent.findUnique({
    where: { id },
    select: {
      id: true,
      module: true,
      eventType: true,
      entityType: true,
      entityId: true,
      actorId: true,
      actorName: true,
      occurredAt: true,
      summary: true,
      metadata: true,
      sensitivity: true,
    },
  });

  if (!row) {
    throw new AuditServiceError("Audit event not found", "VALIDATION");
  }

  const { preview, hidden } = formatMetadataPreview(row.metadata, row.sensitivity);

  return {
    id: row.id,
    module: row.module,
    moduleLabel: AUDIT_MODULE_LABELS_FA[row.module] ?? row.module,
    eventType: row.eventType,
    entityType: row.entityType,
    entityId: row.entityId,
    entityHref: buildAuditHref(row.entityType, row.entityId, row.metadata),
    actorId: row.actorId,
    actorName: row.actorName?.trim() || "سیستم",
    occurredAt: row.occurredAt,
    summary: row.summary,
    sensitivity: row.sensitivity,
    sensitivityLabel: SENSITIVITY_LABELS_FA[row.sensitivity],
    metadataPreview: preview,
    metadataHidden: hidden,
  };
}
