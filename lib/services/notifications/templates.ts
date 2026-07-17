import type { Actor } from "@/lib/services/crm/visibility";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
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

  return prisma.$transaction(async (tx) => {
    const existing = await tx.notificationTemplate.findUnique({
      where: {
        eventKey_channel_locale: {
          eventKey: data.eventKey,
          channel: data.channel,
          locale: data.locale,
        },
      },
    });

    const nextIsActive = data.isActive ?? true;
    const row = await tx.notificationTemplate.upsert({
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
        isActive: nextIsActive,
      },
      update: {
        subject: data.subject ?? null,
        titleTemplate: data.titleTemplate ?? null,
        bodyTemplate: data.bodyTemplate,
        isActive: nextIsActive,
      },
    });

    let eventType = existing ? "TEMPLATE_UPDATED" : "TEMPLATE_CREATED";
    if (existing && existing.isActive !== nextIsActive) {
      eventType = nextIsActive ? "TEMPLATE_ENABLED" : "TEMPLATE_DISABLED";
    }

    await appendGapAuditEvent(tx, {
      module: "NOTIFICATIONS",
      eventType,
      entityType: "NotificationTemplate",
      entityId: row.id,
      actorId: actor.id,
      metadata: {
        eventKey: row.eventKey,
        channel: row.channel,
        locale: row.locale,
        isActive: row.isActive,
        created: !existing,
      },
    });

    return row;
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

  return prisma.$transaction(async (tx) => {
    const existing = await tx.notificationTemplate.findUnique({
      where: { id },
    });
    if (!existing) throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");

    const row = await tx.notificationTemplate.update({
      where: { id },
      data: parsed.data,
    });

    let eventType = "TEMPLATE_UPDATED";
    if (
      parsed.data.isActive !== undefined &&
      parsed.data.isActive !== existing.isActive
    ) {
      eventType = parsed.data.isActive
        ? "TEMPLATE_ENABLED"
        : "TEMPLATE_DISABLED";
    }

    await appendGapAuditEvent(tx, {
      module: "NOTIFICATIONS",
      eventType,
      entityType: "NotificationTemplate",
      entityId: row.id,
      actorId: actor.id,
      metadata: {
        eventKey: row.eventKey,
        channel: row.channel,
        locale: row.locale,
        isActive: row.isActive,
        fields: Object.keys(parsed.data),
      },
    });

    return row;
  });
}
