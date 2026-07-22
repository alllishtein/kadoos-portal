import type { NotificationChannel, Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import { recoverStaleSendingRows } from "@/lib/services/notifications/dispatch/recover";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";

const recoverInputSchema = z.object({
  channel: z.enum(["SMS", "EMAIL", "ALL"]).default("ALL"),
});

type DeliveryOperationResult = {
  id: string;
  status: "PENDING" | "CANCELLED";
  changed: boolean;
};

async function assertDeliveryAdmin(actor: Actor): Promise<void> {
  if (!(await hasNotificationAdminAccess(actor))) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
}

function assertDeliveryId(id: string): string {
  const normalized = id?.trim();
  if (!normalized) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  return normalized;
}

function auditMetadata(input: {
  notificationId: string;
  channel: NotificationChannel;
  fromStatus: string;
  toStatus: string;
  attemptCount: number;
  maxAttempts: number;
}): Prisma.InputJsonValue {
  return {
    notificationId: input.notificationId,
    channel: input.channel,
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    attemptCount: input.attemptCount,
    maxAttempts: input.maxAttempts,
  };
}

/**
 * Manually requeue one failed SMS/EMAIL delivery.
 * No row is created; the guarded FAILED -> PENDING update and audit are atomic.
 */
export async function retryDelivery(
  actor: Actor,
  id: string,
): Promise<DeliveryOperationResult> {
  await assertDeliveryAdmin(actor);
  const deliveryId = assertDeliveryId(id);

  return prisma.$transaction(async (tx) => {
    const current = await tx.notificationDelivery.findUnique({
      where: { id: deliveryId },
      select: {
        id: true,
        notificationId: true,
        status: true,
        channel: true,
        attemptCount: true,
        maxAttempts: true,
      },
    });

    if (!current) {
      throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
    }
    if (current.status !== "FAILED") {
      throw new NotificationServiceError("CONFLICT", "CONFLICT");
    }
    if (current.channel !== "SMS" && current.channel !== "EMAIL") {
      throw new NotificationServiceError("VALIDATION", "VALIDATION");
    }
    if (current.attemptCount >= current.maxAttempts) {
      throw new NotificationServiceError("CONFLICT", "CONFLICT");
    }

    const now = new Date();
    const updated = await tx.notificationDelivery.updateMany({
      where: {
        id: current.id,
        status: "FAILED",
        attemptCount: { lt: current.maxAttempts },
      },
      data: {
        status: "PENDING",
        nextAttemptAt: now,
        sentAt: null,
        provider: null,
        providerMessageId: null,
      },
    });

    if (updated.count !== 1) {
      throw new NotificationServiceError("CONFLICT", "CONFLICT");
    }

    await appendGapAuditEvent(tx, {
      module: "NOTIFICATIONS",
      eventType: "DELIVERY_RETRIED",
      entityType: "NotificationDelivery",
      entityId: current.id,
      actorId: actor.id,
      metadata: auditMetadata({
        notificationId: current.notificationId,
        channel: current.channel,
        fromStatus: current.status,
        toStatus: "PENDING",
        attemptCount: current.attemptCount,
        maxAttempts: current.maxAttempts,
      }),
    });

    return { id: current.id, status: "PENDING", changed: true };
  });
}

/**
 * Cancel only queued work. Repeating cancel on CANCELLED is an idempotent no-op.
 * SENT and SENDING are never cancellable.
 */
export async function cancelDelivery(
  actor: Actor,
  id: string,
): Promise<DeliveryOperationResult> {
  await assertDeliveryAdmin(actor);
  const deliveryId = assertDeliveryId(id);

  return prisma.$transaction(async (tx) => {
    const current = await tx.notificationDelivery.findUnique({
      where: { id: deliveryId },
      select: {
        id: true,
        notificationId: true,
        status: true,
        channel: true,
        attemptCount: true,
        maxAttempts: true,
      },
    });

    if (!current) {
      throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
    }
    if (current.status === "CANCELLED") {
      return { id: current.id, status: "CANCELLED", changed: false };
    }
    if (current.status !== "PENDING") {
      throw new NotificationServiceError("CONFLICT", "CONFLICT");
    }

    const updated = await tx.notificationDelivery.updateMany({
      where: { id: current.id, status: "PENDING" },
      data: {
        status: "CANCELLED",
        nextAttemptAt: null,
      },
    });

    if (updated.count !== 1) {
      throw new NotificationServiceError("CONFLICT", "CONFLICT");
    }

    await appendGapAuditEvent(tx, {
      module: "NOTIFICATIONS",
      eventType: "DELIVERY_CANCELLED",
      entityType: "NotificationDelivery",
      entityId: current.id,
      actorId: actor.id,
      metadata: auditMetadata({
        notificationId: current.notificationId,
        channel: current.channel,
        fromStatus: current.status,
        toStatus: "CANCELLED",
        attemptCount: current.attemptCount,
        maxAttempts: current.maxAttempts,
      }),
    });

    return { id: current.id, status: "CANCELLED", changed: true };
  });
}

/**
 * Admin wrapper over the dispatcher's stale-SENDING recovery primitive.
 * Recovery transitions and one audit row per changed delivery commit atomically.
 */
export async function recoverDeliveries(actor: Actor, raw: unknown) {
  await assertDeliveryAdmin(actor);
  const parsed = recoverInputSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const recovered = await recoverStaleSendingRows(tx, parsed.data.channel);

    for (const row of recovered) {
      await appendGapAuditEvent(tx, {
        module: "NOTIFICATIONS",
        eventType: "DELIVERY_RECOVERED",
        entityType: "NotificationDelivery",
        entityId: row.id,
        actorId: actor.id,
        metadata: auditMetadata({
          notificationId: row.notificationId,
          channel: row.channel,
          fromStatus: "SENDING",
          toStatus: row.status,
          attemptCount: row.attemptCount,
          maxAttempts: row.maxAttempts,
        }),
      });
    }

    return {
      recovered: recovered.length,
      pending: recovered.filter((row) => row.status === "PENDING").length,
      failed: recovered.filter((row) => row.status === "FAILED").length,
      channel: parsed.data.channel,
    };
  });
}
