import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendAuditEvent } from "@/lib/services/audit/events";

import { applyLicense } from "./apply";
import { hashLicenseKey } from "./verify";

/**
 * Apply a verified license and append a SYSTEM audit row (M3).
 * Does not modify applyLicense verification or persistence logic.
 */
export async function applyLicenseWithAudit(actor: Actor, raw: string) {
  const record = await applyLicense(actor, raw);
  const licenseKeyHash = hashLicenseKey(raw);

  await appendAuditEvent(prisma, {
    module: "SYSTEM",
    eventType: "LICENSE_APPLIED",
    entityType: "LicenseRecord",
    entityId: record.id,
    actorId: actor.id,
    occurredAt: new Date(),
    summary: "مجوز استقرار اعمال شد",
    metadata: {
      licenseKeyHash,
      customerLabel: record.customerLabel,
      modules: record.modules,
      appliedById: actor.id,
    },
  });

  return record;
}
