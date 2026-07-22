import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";

import { parseDeliveryAdminQuery } from "./dto";
import {
  buildDeliveryWhere,
  countDeliveries,
  countDeliveriesByStatus,
  countRetryableDeliveries,
  resolveTemplateFilter,
} from "./repository";

export type DeliverySummaryResponse = {
  pending: number;
  sending: number;
  sent: number;
  failed: number;
  cancelled: number;
  skipped: number;
  retryable: number;
  last24h: number;
  last7d: number;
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

function emptyStatusCounts() {
  return {
    pending: 0,
    sending: 0,
    sent: 0,
    failed: 0,
    cancelled: 0,
    skipped: 0,
  };
}

/**
 * Delivery queue counters for SUPER_ADMIN.
 * Status counters honor the request date range + filters.
 * last24h / last7d use rolling windows with the same non-date filters.
 */
export async function getDeliverySummary(
  actor: Actor,
  raw: unknown,
): Promise<DeliverySummaryResponse> {
  await assertDeliveryAdmin(actor);

  const { filters, range, applied } = parseDeliveryAdminQuery(raw);
  const template = await resolveTemplateFilter(filters.templateId);

  if (filters.templateId && !template) {
    throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  }

  const baseFilters = {
    status: filters.status,
    channel: filters.channel,
    provider: filters.provider,
    eventKey: filters.eventKey,
    templateId: filters.templateId,
  };

  if (
    template &&
    filters.channel &&
    template.channel !== filters.channel
  ) {
    return {
      ...emptyStatusCounts(),
      retryable: 0,
      last24h: 0,
      last7d: 0,
      filters: {
        ...baseFilters,
        eventKey: filters.eventKey,
        from: applied.from,
        to: applied.to,
      },
    };
  }

  const rangedWhere = buildDeliveryWhere(
    { ...baseFilters, createdFrom: range.from, createdTo: range.to },
    template,
  );

  const now = new Date();
  const last24hFrom = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last7dFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const where24h = buildDeliveryWhere(
    { ...baseFilters, createdFrom: last24hFrom, createdTo: now },
    template,
  );
  const where7d = buildDeliveryWhere(
    { ...baseFilters, createdFrom: last7dFrom, createdTo: now },
    template,
  );

  // When a status filter is applied, status counters still break down by status
  // within that filtered set (usually a single bucket).
  const [grouped, retryable, last24h, last7d] = await Promise.all([
    countDeliveriesByStatus(rangedWhere),
    countRetryableDeliveries(rangedWhere),
    countDeliveries(where24h),
    countDeliveries(where7d),
  ]);

  const counts = emptyStatusCounts();
  for (const row of grouped) {
    switch (row.status) {
      case "PENDING":
        counts.pending = row._count;
        break;
      case "SENDING":
        counts.sending = row._count;
        break;
      case "SENT":
        counts.sent = row._count;
        break;
      case "FAILED":
        counts.failed = row._count;
        break;
      case "CANCELLED":
        counts.cancelled = row._count;
        break;
      case "SKIPPED":
        counts.skipped = row._count;
        break;
      default:
        break;
    }
  }

  return {
    ...counts,
    retryable,
    last24h,
    last7d,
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
