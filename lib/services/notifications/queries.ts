import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { notificationListQuerySchema } from "@/lib/validations/notifications";

export async function listNotifications(actor: Actor, raw: unknown) {
  const parsed = notificationListQuerySchema.safeParse(raw);
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  const { page, pageSize, status } = parsed.data;
  const skip = (page - 1) * pageSize;

  const where: Prisma.NotificationWhereInput = {
    recipientUserId: actor.id,
    deletedAt: null,
    ...(status === "unread" ? { readAt: null } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      select: {
        id: true,
        category: true,
        eventKey: true,
        title: true,
        body: true,
        href: true,
        entityType: true,
        entityId: true,
        readAt: true,
        createdAt: true,
      },
    }),
    prisma.notification.count({ where }),
  ]);

  return { items, total, page, pageSize, status };
}

export async function getNotification(actor: Actor, id: string) {
  const row = await prisma.notification.findFirst({
    where: { id, recipientUserId: actor.id, deletedAt: null },
  });
  if (!row) throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  return row;
}

export async function markNotificationRead(actor: Actor, id: string) {
  const row = await prisma.notification.findFirst({
    where: { id, recipientUserId: actor.id, deletedAt: null },
  });
  if (!row) throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  if (row.readAt) return row;

  return prisma.notification.update({
    where: { id },
    data: { readAt: new Date() },
  });
}

export async function markAllNotificationsRead(actor: Actor) {
  const result = await prisma.notification.updateMany({
    where: {
      recipientUserId: actor.id,
      deletedAt: null,
      readAt: null,
    },
    data: { readAt: new Date() },
  });
  return { updated: result.count };
}
