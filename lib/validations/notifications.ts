import {
  NotificationCategory,
  NotificationChannel,
  NotificationEventKey,
} from "@prisma/client";
import { z } from "zod";

export const notificationListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["all", "unread"]).default("all"),
});

export const updatePreferencesSchema = z.object({
  items: z
    .array(
      z.object({
        category: z.nativeEnum(NotificationCategory),
        channel: z.nativeEnum(NotificationChannel),
        enabled: z.boolean(),
      }),
    )
    .min(1)
    .max(100),
});

export const upsertTemplateSchema = z.object({
  eventKey: z.nativeEnum(NotificationEventKey),
  channel: z.nativeEnum(NotificationChannel),
  locale: z.string().trim().min(2).max(10).default("fa"),
  subject: z.string().trim().max(500).nullable().optional(),
  titleTemplate: z.string().trim().max(500).nullable().optional(),
  bodyTemplate: z.string().trim().min(1).max(5000),
  isActive: z.boolean().optional(),
});

export const patchTemplateSchema = z.object({
  subject: z.string().trim().max(500).nullable().optional(),
  titleTemplate: z.string().trim().max(500).nullable().optional(),
  bodyTemplate: z.string().trim().min(1).max(5000).optional(),
  isActive: z.boolean().optional(),
  locale: z.string().trim().min(2).max(10).optional(),
});

export const emitNotificationSchema = z.object({
  recipientUserIds: z.array(z.string().cuid()).min(1).max(100),
  eventKey: z.nativeEnum(NotificationEventKey),
  vars: z.record(z.string(), z.union([z.string(), z.number()])).default({}),
  entityType: z.string().trim().max(100).optional(),
  entityId: z.string().trim().max(100).optional(),
  href: z.string().trim().max(500).optional(),
  channels: z.array(z.nativeEnum(NotificationChannel)).optional(),
  actorUserId: z.string().cuid().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export const dispatchBatchSchema = z.object({
  batchSize: z.coerce.number().int().min(1).max(100).optional(),
  channel: z.enum(["SMS", "EMAIL", "ALL"]).optional(),
});
