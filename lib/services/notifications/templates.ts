import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { canManageNotificationTemplates } from "@/lib/services/notifications/permissions";
import { prisma } from "@/lib/db/prisma";
import {
  patchTemplateSchema,
  upsertTemplateSchema,
} from "@/lib/validations/notifications";

export async function listTemplates(actor: Actor) {
  if (!canManageNotificationTemplates(actor.role)) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
  return prisma.notificationTemplate.findMany({
    orderBy: [{ eventKey: "asc" }, { channel: "asc" }],
  });
}

export async function getTemplate(actor: Actor, id: string) {
  if (!canManageNotificationTemplates(actor.role)) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
  const row = await prisma.notificationTemplate.findUnique({ where: { id } });
  if (!row) throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  return row;
}

export async function upsertTemplate(actor: Actor, raw: unknown) {
  if (!canManageNotificationTemplates(actor.role)) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
  const parsed = upsertTemplateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  const data = parsed.data;
  return prisma.notificationTemplate.upsert({
    where: {
      eventKey_channel_locale: {
        eventKey: data.eventKey,
        channel: data.channel,
        locale: data.locale,
      },
    },
    create: {
      eventKey: data.eventKey,
      channel: data.channel,
      locale: data.locale,
      subject: data.subject ?? null,
      titleTemplate: data.titleTemplate ?? null,
      bodyTemplate: data.bodyTemplate,
      isActive: data.isActive ?? true,
    },
    update: {
      subject: data.subject ?? null,
      titleTemplate: data.titleTemplate ?? null,
      bodyTemplate: data.bodyTemplate,
      isActive: data.isActive ?? true,
    },
  });
}

export async function patchTemplate(actor: Actor, id: string, raw: unknown) {
  if (!canManageNotificationTemplates(actor.role)) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
  const parsed = patchTemplateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }
  const existing = await prisma.notificationTemplate.findUnique({
    where: { id },
  });
  if (!existing) throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");

  return prisma.notificationTemplate.update({
    where: { id },
    data: parsed.data,
  });
}
