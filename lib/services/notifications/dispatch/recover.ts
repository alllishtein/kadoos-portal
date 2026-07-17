import { Prisma, type NotificationDeliveryStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

import { getStaleSendingSec } from "./config";
import type { DispatchChannelFilter } from "./types";

type RecoveryDbClient = Prisma.TransactionClient | typeof prisma;

export type RecoveredDelivery = {
  id: string;
  notificationId: string;
  channel: "SMS" | "EMAIL";
  status: NotificationDeliveryStatus;
  attemptCount: number;
  maxAttempts: number;
};

function channelFilter(channel: DispatchChannelFilter) {
  if (channel === "ALL") {
    return Prisma.sql`AND channel IN ('SMS'::"NotificationChannel", 'EMAIL'::"NotificationChannel")`;
  }
  return Prisma.sql`AND channel = ${channel}::"NotificationChannel"`;
}

/**
 * Recover deliveries stuck in SENDING after a worker crash.
 * The row transition is shared by automatic dispatch and N4b admin recovery.
 */
export async function recoverStaleSendingRows(
  db: RecoveryDbClient,
  channel: DispatchChannelFilter,
): Promise<RecoveredDelivery[]> {
  const staleBefore = new Date(Date.now() - getStaleSendingSec() * 1000);
  const filter = channelFilter(channel);
  return db.$queryRaw<RecoveredDelivery[]>`
    UPDATE "NotificationDelivery" AS d
    SET
      status = CASE
        WHEN d."attemptCount" >= d."maxAttempts"
          THEN 'FAILED'::"NotificationDeliveryStatus"
        ELSE 'PENDING'::"NotificationDeliveryStatus"
      END,
      "nextAttemptAt" = CASE
        WHEN d."attemptCount" >= d."maxAttempts" THEN NULL
        ELSE NOW()
      END,
      "lastError" = CASE
        WHEN d."attemptCount" >= d."maxAttempts" THEN 'STALE_SENDING'
        ELSE d."lastError"
      END,
      "updatedAt" = NOW()
    WHERE d.status = 'SENDING'::"NotificationDeliveryStatus"
      ${filter}
      AND d."updatedAt" < ${staleBefore}
    RETURNING
      d.id,
      d."notificationId",
      d.channel,
      d.status,
      d."attemptCount",
      d."maxAttempts"
  `;
}

/** Existing dispatcher contract: recover rows and return only the count. */
export async function recoverStaleSending(
  channel: DispatchChannelFilter,
): Promise<number> {
  const rows = await recoverStaleSendingRows(prisma, channel);
  return rows.length;
}
