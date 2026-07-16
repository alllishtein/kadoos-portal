import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

import type { ClaimedDelivery, DispatchChannelFilter } from "./types";

type RawClaimedRow = {
  id: string;
  notificationId: string;
  channel: "SMS" | "EMAIL";
  attemptCount: number;
  maxAttempts: number;
};

function channelFilter(channel: DispatchChannelFilter) {
  if (channel === "ALL") {
    return Prisma.sql`AND channel IN ('SMS'::"NotificationChannel", 'EMAIL'::"NotificationChannel")`;
  }
  return Prisma.sql`AND channel = ${channel}::"NotificationChannel"`;
}

/** Atomically claim PENDING deliveries for dispatch (FOR UPDATE SKIP LOCKED). */
export async function claimDeliveries(
  batchSize: number,
  channel: DispatchChannelFilter,
): Promise<ClaimedDelivery[]> {
  const filter = channelFilter(channel);
  const rows = await prisma.$queryRaw<RawClaimedRow[]>`
    UPDATE "NotificationDelivery" AS d
    SET
      status = 'SENDING'::"NotificationDeliveryStatus",
      "attemptCount" = d."attemptCount" + 1,
      "updatedAt" = NOW()
    FROM (
      SELECT id
      FROM "NotificationDelivery"
      WHERE status = 'PENDING'::"NotificationDeliveryStatus"
        ${filter}
        AND ("nextAttemptAt" IS NULL OR "nextAttemptAt" <= NOW())
      ORDER BY "createdAt" ASC
      LIMIT ${batchSize}
      FOR UPDATE SKIP LOCKED
    ) AS picked
    WHERE d.id = picked.id
    RETURNING
      d.id,
      d."notificationId",
      d.channel,
      d."attemptCount",
      d."maxAttempts"
  `;

  return rows.map((row) => ({
    id: row.id,
    notificationId: row.notificationId,
    channel: row.channel,
    attemptCount: row.attemptCount,
    maxAttempts: row.maxAttempts,
  }));
}
