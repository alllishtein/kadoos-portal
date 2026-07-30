import { prisma } from "@/lib/db/prisma";
import {
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_DELIVERY_STATUS_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";
import type { Actor } from "@/lib/services/crm/visibility";
import { formatPersianDate } from "@/lib/utils/persian-date";
import { createCsvStream } from "@/lib/utils/csv-stream";

import { parseDeliveryAdminQuery } from "./dto";
import { NotificationServiceError } from "../errors";
import { hasNotificationAdminAccess } from "../permissions";
import {
  buildDeliveryWhere,
  findDeliveries,
  resolveTemplateFilter,
} from "./repository";
import { ensureMaskedDestination, scrubErrorMessage } from "./scrub";

export const DELIVERY_EXPORT_MAX_ROWS = 10_000;

/** SUPER_ADMIN delivery queue CSV export (N4b deferred follow-on). */
export async function exportDeliveriesCsv(actor: Actor, raw: unknown) {
  if (!(await hasNotificationAdminAccess(actor))) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }

  const { filters, range, applied } = parseDeliveryAdminQuery({
    ...(typeof raw === "object" && raw != null ? raw : {}),
    page: 1,
    pageSize: DELIVERY_EXPORT_MAX_ROWS,
  });
  const template = await resolveTemplateFilter(filters.templateId);
  if (filters.templateId && !template) {
    throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  }

  const where = buildDeliveryWhere(
    {
      status: filters.status,
      channel: filters.channel,
      provider: filters.provider,
      eventKey: filters.eventKey,
      templateId: filters.templateId,
      createdFrom: range.from,
      createdTo: range.to,
    },
    template,
  );

  const total = await prisma.notificationDelivery.count({ where });
  if (total > DELIVERY_EXPORT_MAX_ROWS) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  const { rows } = await findDeliveries({
    where,
    skip: 0,
    take: DELIVERY_EXPORT_MAX_ROWS,
  });

  function* csvRows(): Generator<unknown[]> {
    yield [
      "شناسه",
      "وضعیت",
      "کانال",
      "ارائه‌دهنده",
      "مقصد",
      "رویداد",
      "عنوان",
      "تلاش",
      "خطا",
      "ایجاد",
      "ارسال",
    ];
    for (const row of rows) {
      yield [
        row.id,
        NOTIFICATION_DELIVERY_STATUS_LABELS_FA[row.status] ?? row.status,
        NOTIFICATION_CHANNEL_LABELS_FA[row.channel] ?? row.channel,
        row.provider ?? "",
        ensureMaskedDestination(row.channel, row.destination) ?? "",
        NOTIFICATION_EVENT_LABELS_FA[row.notification.eventKey] ??
          row.notification.eventKey,
        row.notification.title,
        row.attemptCount,
        scrubErrorMessage(row.lastError) ?? "",
        formatPersianDate(row.createdAt),
        row.sentAt ? formatPersianDate(row.sentAt) : "",
      ];
    }
  }

  return {
    fileName: `notification-deliveries-${applied.from}_${applied.to}.csv`,
    stream: createCsvStream(csvRows()),
    total,
  };
}
