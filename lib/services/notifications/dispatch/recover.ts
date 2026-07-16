import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

import { getStaleSendingSec } from "./config";
import type { DispatchChannelFilter } from "./types";

function channelFilter(channel: DispatchChannelFilter) {
  if (channel === "ALL") {
    return Prisma.sql`AND channel IN ('SMS'::"NotificationChannel", 'EMAIL'::"NotificationChannel")`;
  }
  return Prisma.sql`AND channel = ${channel}::"NotificationChannel"`;
}

/** Recover deliveries stuck in SENDING after a worker crash. */
export async function recoverStaleSending(
  channel: DispatchChannelFilter,
): Promise<number> {
  const staleSec = getStaleSendingSec();
  const filter = channelFilter(channel);
  const result = await prisma.$executeRaw`
    UPDATE "NotificationDelivery"
    SET
      status = CASE
        WHEN "attemptCount" >= "maxAttempts"
          THEN 'FAILED'::"NotificationDeliveryStatus"
        ELSE 'PENDING'::"NotificationDeliveryStatus"
      END,
      "nextAttemptAt" = CASE
        WHEN "attemptCount" >= "maxAttempts" THEN NULL
        ELSE NOW()
      END,
      "lastError" = CASE
        WHEN "attemptCount" >= "maxAttempts" THEN 'STALE_SENDING'
        ELSE "lastError"
      END,
      "updatedAt" = NOW()
    WHERE status = 'SENDING'::"NotificationDeliveryStatus"
      ${filter}
      AND "updatedAt" < NOW() - (${staleSec} * INTERVAL '1 second')
  `;
  return Number(result);
}
