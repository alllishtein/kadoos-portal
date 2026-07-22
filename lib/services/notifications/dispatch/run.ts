import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";
import { dispatchBatchSchema } from "@/lib/validations/notifications";

import { processDispatchBatch } from "./process";
import type { DispatchBatchOptions } from "./types";

export async function runDispatchAsAdmin(actor: Actor, raw: unknown) {
  if (!(await hasNotificationAdminAccess(actor))) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }

  const parsed = dispatchBatchSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  const options: DispatchBatchOptions = {
    batchSize: parsed.data.batchSize,
    channel: parsed.data.channel,
  };

  // Fail-closed admin action: ledger the trigger before the batch runs.
  await appendGapAuditEvent(prisma, {
    module: "NOTIFICATIONS",
    eventType: "DISPATCH_TRIGGERED",
    entityType: "NotificationDispatch",
    entityId: `manual:${actor.id}:${Date.now()}`,
    actorId: actor.id,
    metadata: {
      batchSize: options.batchSize ?? null,
      channel: options.channel ?? "ALL",
      source: "ADMIN_API",
    },
  });

  return processDispatchBatch(options);
}
