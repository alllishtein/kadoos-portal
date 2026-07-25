import type { AuditSensitivity, Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { formatPersianDate } from "@/lib/utils/persian-date";
import { createCsvStream } from "./csv";
import {
  AUDIT_MODULE_LABELS_FA,
  AUDIT_MODULES,
  type AuditModule,
} from "./dto";
import { assertAuditAdmin, AuditServiceError } from "./permissions";
import { formatAuditDay, resolveAuditDateRange } from "./range";

/** ADR-028 export caps. */
export const AUDIT_EXPORT_MAX_DAYS = 90;
export const AUDIT_EXPORT_MAX_ROWS = 10_000;

const AUDIT_SENSITIVITIES = ["PUBLIC", "INTERNAL", "SENSITIVE"] as const;

const SENSITIVITY_LABELS_FA: Record<AuditSensitivity, string> = {
  PUBLIC: "عمومی",
  INTERNAL: "داخلی",
  SENSITIVE: "حساس",
};

const optionalString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().optional(),
);

const auditExportQuerySchema = z.object({
  module: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.enum(AUDIT_MODULES).optional(),
  ),
  actorId: optionalString,
  from: optionalString,
  to: optionalString,
  sensitivity: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.enum(AUDIT_SENSITIVITIES).optional(),
  ),
});

export type AuditExportFilters = {
  module?: AuditModule;
  actorId?: string;
  from: string;
  to: string;
  sensitivity?: AuditSensitivity;
};

function buildWhere(
  range: { from: Date; to: Date },
  filters: {
    module?: AuditModule;
    actorId?: string;
    sensitivity?: AuditSensitivity;
  },
): Prisma.AuditEventWhereInput {
  return {
    occurredAt: { gte: range.from, lte: range.to },
    ...(filters.module ? { module: filters.module } : {}),
    ...(filters.actorId ? { actorId: filters.actorId } : {}),
    ...(filters.sensitivity ? { sensitivity: filters.sensitivity } : {}),
  };
}

/**
 * SUPER_ADMIN-only AuditEvent CSV export (ADR-028).
 * Rejects ranges over 90 days and result sets over 10_000 rows.
 * Does not include raw metadata or identifiers.
 */
export async function exportAuditEventsCsv(actor: Actor, raw: unknown) {
  await assertAuditAdmin(actor);

  const parsed = auditExportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new AuditServiceError("Invalid export filters", "VALIDATION");
  }

  const { module, actorId, sensitivity } = parsed.data;
  const range = resolveAuditDateRange(
    parsed.data.from,
    parsed.data.to,
    AUDIT_EXPORT_MAX_DAYS,
    AUDIT_EXPORT_MAX_DAYS,
  );
  const where = buildWhere(range, { module, actorId, sensitivity });

  const total = await prisma.auditEvent.count({ where });
  if (total > AUDIT_EXPORT_MAX_ROWS) {
    throw new AuditServiceError(
      `Export exceeds ${AUDIT_EXPORT_MAX_ROWS} rows`,
      "VALIDATION",
    );
  }

  const rows = await prisma.auditEvent.findMany({
    where,
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
    take: AUDIT_EXPORT_MAX_ROWS,
    select: {
      occurredAt: true,
      module: true,
      eventType: true,
      actorId: true,
      actorName: true,
      entityType: true,
      entityId: true,
      summary: true,
      sensitivity: true,
    },
  });

  const filters: AuditExportFilters = {
    module,
    actorId,
    from: formatAuditDay(range.from),
    to: formatAuditDay(range.to),
    sensitivity,
  };

  function* csvRows(): Generator<unknown[]> {
    yield [
      "زمان",
      "ماژول",
      "رویداد",
      "شناسه کنشگر",
      "نام کنشگر",
      "نوع موجودیت",
      "شناسه موجودیت",
      "خلاصه",
      "حساسیت",
    ];
    for (const row of rows) {
      yield [
        formatPersianDate(row.occurredAt),
        AUDIT_MODULE_LABELS_FA[row.module] ?? row.module,
        row.eventType,
        row.actorId ?? "",
        row.actorName ?? "",
        row.entityType,
        row.entityId,
        row.summary,
        SENSITIVITY_LABELS_FA[row.sensitivity] ?? row.sensitivity,
      ];
    }
  }

  return {
    fileName: `audit-events-${filters.from}_${filters.to}.csv`,
    stream: createCsvStream(csvRows()),
    total,
    filters,
  };
}
