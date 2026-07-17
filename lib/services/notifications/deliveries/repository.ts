import type {
  NotificationChannel,
  NotificationDeliveryStatus,
  NotificationEventKey,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type DeliveryFilterInput = {
  status?: NotificationDeliveryStatus;
  channel?: NotificationChannel;
  provider?: string;
  eventKey?: NotificationEventKey;
  templateId?: string;
  createdFrom?: Date;
  createdTo?: Date;
};

export type ResolvedTemplateFilter = {
  eventKey: NotificationEventKey;
  channel: NotificationChannel;
} | null;

export async function resolveTemplateFilter(
  templateId: string | undefined,
): Promise<ResolvedTemplateFilter> {
  if (!templateId) return null;
  const template = await prisma.notificationTemplate.findUnique({
    where: { id: templateId },
    select: { eventKey: true, channel: true },
  });
  if (!template) return null;
  return { eventKey: template.eventKey, channel: template.channel };
}

/**
 * Shared Prisma where builder for delivery list / summary / counters.
 * Callers must assert SUPER_ADMIN before querying.
 */
export function buildDeliveryWhere(
  filters: DeliveryFilterInput,
  template?: ResolvedTemplateFilter,
): Prisma.NotificationDeliveryWhereInput {
  const eventKey = template?.eventKey ?? filters.eventKey;
  const channel = template?.channel ?? filters.channel;

  const notificationFilter: Prisma.NotificationWhereInput = {};
  if (eventKey) {
    notificationFilter.eventKey = eventKey;
  }

  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(channel ? { channel } : {}),
    ...(filters.provider
      ? { provider: { equals: filters.provider, mode: "insensitive" } }
      : {}),
    ...(filters.createdFrom || filters.createdTo
      ? {
          createdAt: {
            ...(filters.createdFrom ? { gte: filters.createdFrom } : {}),
            ...(filters.createdTo ? { lte: filters.createdTo } : {}),
          },
        }
      : {}),
    ...(Object.keys(notificationFilter).length > 0
      ? { notification: notificationFilter }
      : {}),
  };
}

export const deliveryListSelect = {
  id: true,
  notificationId: true,
  status: true,
  channel: true,
  provider: true,
  destination: true,
  attemptCount: true,
  maxAttempts: true,
  nextAttemptAt: true,
  sentAt: true,
  lastError: true,
  createdAt: true,
  updatedAt: true,
  notification: {
    select: {
      eventKey: true,
      category: true,
      title: true,
      recipientUserId: true,
    },
  },
} satisfies Prisma.NotificationDeliverySelect;

export const deliveryDetailSelect = {
  id: true,
  notificationId: true,
  status: true,
  channel: true,
  provider: true,
  providerMessageId: true,
  destination: true,
  attemptCount: true,
  maxAttempts: true,
  nextAttemptAt: true,
  sentAt: true,
  lastError: true,
  createdAt: true,
  updatedAt: true,
  notification: {
    select: {
      id: true,
      eventKey: true,
      category: true,
      title: true,
      body: true,
      href: true,
      entityType: true,
      entityId: true,
      payload: true,
      recipientUserId: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.NotificationDeliverySelect;

export type DeliveryListRow = Prisma.NotificationDeliveryGetPayload<{
  select: typeof deliveryListSelect;
}>;

export type DeliveryDetailRow = Prisma.NotificationDeliveryGetPayload<{
  select: typeof deliveryDetailSelect;
}>;

export async function findDeliveries(args: {
  where: Prisma.NotificationDeliveryWhereInput;
  skip: number;
  take: number;
}): Promise<{ rows: DeliveryListRow[]; total: number }> {
  const [rows, total] = await Promise.all([
    prisma.notificationDelivery.findMany({
      where: args.where,
      select: deliveryListSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: args.skip,
      take: args.take,
    }),
    prisma.notificationDelivery.count({ where: args.where }),
  ]);
  return { rows, total };
}

export async function findDeliveryById(
  id: string,
): Promise<DeliveryDetailRow | null> {
  return prisma.notificationDelivery.findUnique({
    where: { id },
    select: deliveryDetailSelect,
  });
}

export async function countDeliveriesByStatus(
  where: Prisma.NotificationDeliveryWhereInput,
): Promise<Array<{ status: NotificationDeliveryStatus; _count: number }>> {
  const grouped = await prisma.notificationDelivery.groupBy({
    by: ["status"],
    where,
    _count: { _all: true },
  });
  return grouped.map((row) => ({
    status: row.status,
    _count: row._count._all,
  }));
}

export async function countDeliveries(
  where: Prisma.NotificationDeliveryWhereInput,
): Promise<number> {
  return prisma.notificationDelivery.count({ where });
}

export async function countRetryableDeliveries(
  baseWhere: Prisma.NotificationDeliveryWhereInput,
): Promise<number> {
  return prisma.notificationDelivery.count({
    where: {
      AND: [
        baseWhere,
        {
          channel: { in: ["SMS", "EMAIL"] },
          status: "PENDING",
          OR: [{ attemptCount: { gt: 0 } }, { nextAttemptAt: { not: null } }],
        },
      ],
    },
  });
}

export async function findActiveTemplate(args: {
  eventKey: NotificationEventKey;
  channel: NotificationChannel;
}) {
  return prisma.notificationTemplate.findFirst({
    where: {
      eventKey: args.eventKey,
      channel: args.channel,
      locale: "fa",
      isActive: true,
    },
    select: {
      id: true,
      eventKey: true,
      channel: true,
      locale: true,
      subject: true,
      titleTemplate: true,
      bodyTemplate: true,
      isActive: true,
    },
  });
}
