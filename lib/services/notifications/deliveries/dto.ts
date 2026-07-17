import type {
  NotificationChannel,
  NotificationDeliveryStatus,
  NotificationEventKey,
} from "@prisma/client";
import {
  NotificationDeliveryStatus as StatusEnum,
  NotificationEventKey as EventKeyEnum,
} from "@prisma/client";
import { z } from "zod";

import { NotificationServiceError } from "@/lib/services/notifications/errors";

const DAY_MS = 24 * 60 * 60 * 1000;

export const DELIVERY_LIST_DEFAULT_DAYS = 7;
export const DELIVERY_LIST_MAX_DAYS = 90;

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const deliveryAdminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(25),
  status: z.nativeEnum(StatusEnum).optional(),
  channel: z.enum(["SMS", "EMAIL", "IN_APP"]).optional(),
  provider: optionalString,
  eventKey: z.nativeEnum(EventKeyEnum).optional(),
  templateId: optionalString,
  from: optionalString,
  to: optionalString,
});

export type DeliveryAdminParsed = {
  page: number;
  pageSize: number;
  status?: NotificationDeliveryStatus;
  channel?: NotificationChannel;
  provider?: string;
  eventKey?: NotificationEventKey;
  templateId?: string;
  from: string;
  to: string;
};

export type DeliveryListItem = {
  id: string;
  notificationId: string;
  status: NotificationDeliveryStatus;
  channel: NotificationChannel;
  provider: string | null;
  destination: string | null;
  attemptCount: number;
  maxAttempts: number;
  nextAttemptAt: string | null;
  sentAt: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  eventKey: string;
  category: string;
  title: string;
  recipientUserId: string;
  retryable: boolean;
};

function parseDay(value: string, endOfDay: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const suffix = endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z";
  const date = new Date(`${value}${suffix}`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

export function formatDeliveryDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function resolveDeliveryDateRange(
  fromValue: string | undefined,
  toValue: string | undefined,
  defaultDays = DELIVERY_LIST_DEFAULT_DAYS,
  maxDays = DELIVERY_LIST_MAX_DAYS,
): { from: Date; to: Date } {
  const span = Math.max(1, defaultDays) - 1;
  const now = new Date();
  const defaultTo = new Date(now);
  defaultTo.setUTCHours(23, 59, 59, 999);

  const defaultFrom = new Date(defaultTo);
  defaultFrom.setUTCDate(defaultFrom.getUTCDate() - span);
  defaultFrom.setUTCHours(0, 0, 0, 0);

  const to = toValue ? parseDay(toValue, true) : defaultTo;
  if (!to) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  const from = fromValue
    ? parseDay(fromValue, false)
    : toValue
      ? (() => {
          const value = new Date(to);
          value.setUTCDate(value.getUTCDate() - span);
          value.setUTCHours(0, 0, 0, 0);
          return value;
        })()
      : defaultFrom;

  if (!from) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  if (from.getTime() > to.getTime()) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  if (to.getTime() - from.getTime() >= maxDays * DAY_MS) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  return { from, to };
}

export function parseDeliveryAdminQuery(raw: unknown): {
  filters: {
    page: number;
    pageSize: number;
    status?: NotificationDeliveryStatus;
    channel?: NotificationChannel;
    provider?: string;
    eventKey?: NotificationEventKey;
    templateId?: string;
  };
  range: { from: Date; to: Date };
  applied: { from: string; to: string };
} {
  const parsed = deliveryAdminQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  const range = resolveDeliveryDateRange(parsed.data.from, parsed.data.to);
  return {
    filters: {
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
      status: parsed.data.status,
      channel: parsed.data.channel,
      provider: parsed.data.provider,
      eventKey: parsed.data.eventKey,
      templateId: parsed.data.templateId,
    },
    range,
    applied: {
      from: formatDeliveryDay(range.from),
      to: formatDeliveryDay(range.to),
    },
  };
}

export function isDeliveryRetryable(row: {
  status: NotificationDeliveryStatus;
  channel: NotificationChannel;
  attemptCount: number;
  nextAttemptAt: Date | null;
}): boolean {
  if (row.channel !== "SMS" && row.channel !== "EMAIL") return false;
  if (row.status !== "PENDING") return false;
  return row.attemptCount > 0 || row.nextAttemptAt != null;
}
