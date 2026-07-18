import type {
  NotificationCategory,
  NotificationChannel,
  NotificationPreference,
} from "@prisma/client";

import {
  PREFERENCE_CATEGORIES,
  PREFERENCE_CHANNELS,
} from "@/lib/constants/notifications";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { updatePreferencesSchema } from "@/lib/validations/notifications";

/** Lazy prefs: absence of row = enabled. */
export async function isChannelEnabled(
  userId: string,
  category: NotificationCategory,
  channel: NotificationChannel,
): Promise<boolean> {
  const row = await prisma.notificationPreference.findUnique({
    where: {
      userId_category_channel: { userId, category, channel },
    },
  });
  if (!row) return true;
  return row.enabled;
}

/**
 * Batch-load preference rows for emit paths.
 * Missing rows mean enabled (same lazy-default as `isChannelEnabled`).
 */
export async function loadChannelPreferenceMap(
  userIds: string[],
  category: NotificationCategory,
  channels: NotificationChannel[],
): Promise<Map<string, boolean>> {
  const uniqueUserIds = [...new Set(userIds)];
  const uniqueChannels = [...new Set(channels)];
  const map = new Map<string, boolean>();

  if (uniqueUserIds.length === 0 || uniqueChannels.length === 0) {
    return map;
  }

  const rows = await prisma.notificationPreference.findMany({
    where: {
      userId: { in: uniqueUserIds },
      category,
      channel: { in: uniqueChannels },
    },
    select: { userId: true, channel: true, enabled: true },
  });

  for (const row of rows) {
    map.set(`${row.userId}:${row.channel}`, row.enabled);
  }
  return map;
}

export function isChannelEnabledFromMap(
  map: Map<string, boolean>,
  userId: string,
  channel: NotificationChannel,
): boolean {
  const value = map.get(`${userId}:${channel}`);
  return value === undefined ? true : value;
}

export type PreferenceMatrixCell = {
  category: NotificationCategory;
  channel: NotificationChannel;
  enabled: boolean;
  overridden: boolean;
};

export async function getPreferenceMatrix(
  actor: Actor,
): Promise<PreferenceMatrixCell[]> {
  const rows = await prisma.notificationPreference.findMany({
    where: { userId: actor.id },
  });
  const map = new Map<string, NotificationPreference>();
  for (const row of rows) {
    map.set(`${row.category}:${row.channel}`, row);
  }

  const cells: PreferenceMatrixCell[] = [];
  for (const category of PREFERENCE_CATEGORIES) {
    for (const channel of PREFERENCE_CHANNELS) {
      const row = map.get(`${category}:${channel}`);
      cells.push({
        category,
        channel,
        enabled: row ? row.enabled : true,
        overridden: Boolean(row),
      });
    }
  }
  return cells;
}

export async function updatePreferences(actor: Actor, raw: unknown) {
  const parsed = updatePreferencesSchema.safeParse(raw);
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  await prisma.$transaction(
    parsed.data.items.map((item) =>
      prisma.notificationPreference.upsert({
        where: {
          userId_category_channel: {
            userId: actor.id,
            category: item.category,
            channel: item.channel,
          },
        },
        create: {
          userId: actor.id,
          category: item.category,
          channel: item.channel,
          enabled: item.enabled,
        },
        update: { enabled: item.enabled },
      }),
    ),
  );

  return getPreferenceMatrix(actor);
}
