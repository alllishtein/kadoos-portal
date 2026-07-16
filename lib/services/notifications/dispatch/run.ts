import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { canRunNotificationDispatch } from "@/lib/services/notifications/permissions";
import { dispatchBatchSchema } from "@/lib/validations/notifications";

import { processDispatchBatch } from "./process";
import type { DispatchBatchOptions } from "./types";

export async function runDispatchAsAdmin(actor: Actor, raw: unknown) {
  if (!canRunNotificationDispatch(actor.role)) {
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

  return processDispatchBatch(options);
}
