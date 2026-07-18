import type {
  NotificationChannel,
  NotificationDeliveryStatus,
  NotificationEventKey,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { NOTIFICATION_CATALOG } from "@/lib/services/notifications/catalog";
import {
  isEmailNotificationsEnabled,
  isInAppNotificationsEnabled,
  isSmsNotificationsEnabled,
} from "@/lib/services/notifications/flags";
import { maskEmail, maskMobile } from "@/lib/services/notifications/mask";
import {
  isChannelEnabledFromMap,
  loadChannelPreferenceMap,
} from "@/lib/services/notifications/preferences";
import { renderTemplate } from "@/lib/services/notifications/render";
import { emitNotificationSchema } from "@/lib/validations/notifications";

export type EmitNotificationInput = {
  recipientUserIds: string[];
  eventKey: NotificationEventKey;
  vars?: Record<string, string | number>;
  entityType?: string;
  entityId?: string;
  href?: string;
  channels?: NotificationChannel[];
  actorUserId?: string;
  /** Snapshot only — never read for business logic. */
  payload?: Record<string, unknown>;
};

type DeliveryCreate = {
  channel: NotificationChannel;
  status: NotificationDeliveryStatus;
  provider: string | null;
  destination: string | null;
  sentAt: Date | null;
};

function channelFlagOn(channel: NotificationChannel): boolean {
  switch (channel) {
    case "IN_APP":
      return isInAppNotificationsEnabled();
    case "SMS":
      return isSmsNotificationsEnabled();
    case "EMAIL":
      return isEmailNotificationsEnabled();
    case "PUSH":
      return false;
    default:
      return false;
  }
}

/**
 * Persist inbox + delivery rows (Option A: separate from domain TX).
 * N1: does not dispatch SMS/EMAIL (PENDING rows wait for N4).
 */
export async function emitNotification(raw: EmitNotificationInput | unknown) {
  const parsed = emitNotificationSchema.safeParse(raw);
  if (!parsed.success) {
    console.warn(
      "[notifications.emit] validation failed",
      parsed.error.flatten(),
    );
    return { created: [] as string[], skipped: true as const };
  }

  const input = parsed.data;
  const catalog = NOTIFICATION_CATALOG[input.eventKey];
  const channels = (
    input.channels?.length ? input.channels : catalog.defaultChannels
  ).filter((c) => c !== "PUSH");

  const uniqueIds = [...new Set(input.recipientUserIds)];
  const [users, templates, prefMap] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, mobile: true, email: true },
    }),
    prisma.notificationTemplate.findMany({
      where: {
        eventKey: input.eventKey,
        locale: "fa",
        isActive: true,
        channel: { in: channels },
      },
    }),
    loadChannelPreferenceMap(uniqueIds, catalog.category, channels),
  ]);
  const userMap = new Map(users.map((u) => [u.id, u]));
  const templateMap = new Map(templates.map((t) => [t.channel, t]));

  const createdIds: string[] = [];

  for (const userId of uniqueIds) {
    const user = userMap.get(userId);
    if (!user) {
      console.warn(`[notifications.emit] unknown user ${userId}`);
      continue;
    }

    const inAppTpl = templateMap.get("IN_APP") ?? null;
    const titleSource =
      inAppTpl?.titleTemplate ??
      catalog.defaults.IN_APP?.titleTemplate ??
      catalog.defaults.EMAIL?.titleTemplate ??
      "اعلان";
    const bodySource =
      inAppTpl?.bodyTemplate ??
      catalog.defaults.IN_APP?.bodyTemplate ??
      "{{message}}";

    const title = renderTemplate(titleSource, input.vars, {
      eventKey: input.eventKey,
      field: "title",
    });
    const body = renderTemplate(bodySource, input.vars, {
      eventKey: input.eventKey,
      field: "body",
    });

    const deliveries: DeliveryCreate[] = [];

    for (const channel of channels) {
      const prefOn = isChannelEnabledFromMap(prefMap, userId, channel);
      const flagOn = channelFlagOn(channel);

      if (channel === "IN_APP") {
        deliveries.push({
          channel: "IN_APP",
          status: prefOn && flagOn ? "SENT" : "SKIPPED",
          provider: prefOn && flagOn ? "in_app" : null,
          destination: null,
          sentAt: prefOn && flagOn ? new Date() : null,
        });
        continue;
      }

      if (channel === "SMS") {
        const canSend = prefOn && flagOn && Boolean(user.mobile);
        deliveries.push({
          channel: "SMS",
          status: canSend ? "PENDING" : "SKIPPED",
          provider: null,
          destination: user.mobile ? maskMobile(user.mobile) : null,
          sentAt: null,
        });
        continue;
      }

      if (channel === "EMAIL") {
        const canSend = prefOn && flagOn && Boolean(user.email);
        deliveries.push({
          channel: "EMAIL",
          status: canSend ? "PENDING" : "SKIPPED",
          provider: null,
          destination: user.email ? maskEmail(user.email) : null,
          sentAt: null,
        });
      }
    }

    const snapshot: Prisma.InputJsonValue = {
      ...(input.payload ?? {}),
      vars: input.vars,
      ...(input.actorUserId ? { actorUserId: input.actorUserId } : {}),
    };

    try {
      const row = await prisma.$transaction(async (tx) => {
        return tx.notification.create({
          data: {
            recipientUserId: userId,
            category: catalog.category,
            eventKey: input.eventKey,
            title,
            body,
            payload: snapshot,
            entityType: input.entityType ?? null,
            entityId: input.entityId ?? null,
            href: input.href ?? null,
            deliveries: {
              create: deliveries.map((d) => ({
                channel: d.channel,
                status: d.status,
                provider: d.provider,
                destination: d.destination,
                sentAt: d.sentAt,
              })),
            },
          },
          select: { id: true },
        });
      });
      createdIds.push(row.id);
    } catch (error) {
      console.error("[notifications.emit] failed for user", userId, error);
    }
  }

  return { created: createdIds, skipped: false as const };
}
