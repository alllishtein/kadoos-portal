import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertAuditAdmin, AuditServiceError } from "./permissions";

/** ADR-028 default archive eligibility window (months). */
export const DEFAULT_AUDIT_RETENTION_MONTHS = 36;

export type AuditRetentionOptions = {
  /** When true, only count matching rows; no deletes. Default true. */
  dryRun?: boolean;
  /**
   * Keep events newer than this many months.
   * Falls back to `AUDIT_RETENTION_MONTHS` env, then 36.
   */
  retainMonths?: number;
};

export type AuditRetentionResult = {
  dryRun: boolean;
  retainMonths: number;
  cutoff: Date;
  matchedCount: number;
  deletedCount: number;
};

function resolveRetainMonths(explicit?: number): number {
  if (explicit != null) {
    if (!Number.isInteger(explicit) || explicit < 1 || explicit > 120) {
      throw new AuditServiceError(
        "retainMonths must be an integer between 1 and 120",
        "VALIDATION",
      );
    }
    return explicit;
  }

  const raw = process.env.AUDIT_RETENTION_MONTHS;
  if (raw == null || raw.trim() === "") {
    return DEFAULT_AUDIT_RETENTION_MONTHS;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) {
    throw new AuditServiceError(
      "AUDIT_RETENTION_MONTHS must be an integer between 1 and 120",
      "VALIDATION",
    );
  }
  return parsed;
}

function cutoffForMonths(retainMonths: number, now = new Date()): Date {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - retainMonths);
  return cutoff;
}

/**
 * Ops entrypoint for AuditEvent retention.
 * Deletes (or dry-runs) only `AuditEvent` rows older than the retention window.
 * Never touches domain `*Event` tables. No cron — call explicitly.
 */
export async function runAuditRetention(
  actor: Actor,
  options: AuditRetentionOptions = {},
): Promise<AuditRetentionResult> {
  await assertAuditAdmin(actor);

  const dryRun = options.dryRun !== false;
  const retainMonths = resolveRetainMonths(options.retainMonths);
  const cutoff = cutoffForMonths(retainMonths);
  const where = { occurredAt: { lt: cutoff } };

  const matchedCount = await prisma.auditEvent.count({ where });

  if (dryRun) {
    return {
      dryRun: true,
      retainMonths,
      cutoff,
      matchedCount,
      deletedCount: 0,
    };
  }

  const deleted = await prisma.auditEvent.deleteMany({ where });
  return {
    dryRun: false,
    retainMonths,
    cutoff,
    matchedCount,
    deletedCount: deleted.count,
  };
}
