import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";

import {
  type DeliveryListItem,
  isDeliveryRetryable,
  parseDeliveryAdminQuery,
} from "./dto";
import {
  buildDeliveryWhere,
  findDeliveries,
  resolveTemplateFilter,
} from "./repository";
import {
  ensureMaskedDestination,
  scrubErrorMessage,
} from "./scrub";

export type DeliveryListResponse = {
  items: DeliveryListItem[];
  total: number;
  page: number;
  pageSize: number;
  filters: {
    status?: string;
    channel?: string;
    provider?: string;
    eventKey?: string;
    templateId?: string;
    from: string;
    to: string;
  };
};

async function assertDeliveryAdmin(actor: Actor): Promise<void> {
  if (!(await hasNotificationAdminAccess(actor))) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
}

/**
 * Paginated delivery list for SUPER_ADMIN observability (newest first).
 */
export async function listDeliveries(
  actor: Actor,
  raw: unknown,
): Promise<DeliveryListResponse> {
  await assertDeliveryAdmin(actor);

  const { filters, range, applied } = parseDeliveryAdminQuery(raw);
  const template = await resolveTemplateFilter(filters.templateId);

  if (filters.templateId && !template) {
    throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  }

  // Conflicting channel vs template channel → empty result, not error.
  if (
    template &&
    filters.channel &&
    template.channel !== filters.channel
  ) {
    return {
      items: [],
      total: 0,
      page: filters.page,
      pageSize: filters.pageSize,
      filters: {
        status: filters.status,
        channel: filters.channel,
        provider: filters.provider,
        eventKey: filters.eventKey,
        templateId: filters.templateId,
        from: applied.from,
        to: applied.to,
      },
    };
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

  const skip = (filters.page - 1) * filters.pageSize;
  const { rows, total } = await findDeliveries({
    where,
    skip,
    take: filters.pageSize,
  });

  const items: DeliveryListItem[] = rows.map((row) => ({
    id: row.id,
    notificationId: row.notificationId,
    status: row.status,
    channel: row.channel,
    provider: row.provider,
    destination: ensureMaskedDestination(row.channel, row.destination),
    attemptCount: row.attemptCount,
    maxAttempts: row.maxAttempts,
    nextAttemptAt: row.nextAttemptAt?.toISOString() ?? null,
    sentAt: row.sentAt?.toISOString() ?? null,
    lastError: scrubErrorMessage(row.lastError),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    eventKey: row.notification.eventKey,
    category: row.notification.category,
    title: row.notification.title,
    recipientUserId: row.notification.recipientUserId,
    retryable: isDeliveryRetryable(row),
  }));

  return {
    items,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    filters: {
      status: filters.status,
      channel: filters.channel,
      provider: filters.provider,
      eventKey: filters.eventKey ?? template?.eventKey,
      templateId: filters.templateId,
      from: applied.from,
      to: applied.to,
    },
  };
}
