import { prisma } from "@/lib/db/prisma";

import { computeNextAttemptAt, truncateError } from "./config";

export async function finalizeSent(
  deliveryId: string,
  provider: string,
  providerMessageId?: string,
): Promise<boolean> {
  const result = await prisma.notificationDelivery.updateMany({
    where: { id: deliveryId, status: "SENDING" },
    data: {
      status: "SENT",
      provider,
      providerMessageId: providerMessageId ?? null,
      sentAt: new Date(),
      lastError: null,
      nextAttemptAt: null,
    },
  });
  return result.count === 1;
}

export async function finalizeFailed(
  deliveryId: string,
  errorMessage: string,
): Promise<boolean> {
  const result = await prisma.notificationDelivery.updateMany({
    where: { id: deliveryId, status: "SENDING" },
    data: {
      status: "FAILED",
      lastError: truncateError(errorMessage),
      nextAttemptAt: null,
    },
  });
  return result.count === 1;
}

export async function finalizeRetry(
  deliveryId: string,
  attemptCount: number,
  errorMessage: string,
): Promise<boolean> {
  const result = await prisma.notificationDelivery.updateMany({
    where: { id: deliveryId, status: "SENDING" },
    data: {
      status: "PENDING",
      lastError: truncateError(errorMessage),
      nextAttemptAt: computeNextAttemptAt(attemptCount),
    },
  });
  return result.count === 1;
}
