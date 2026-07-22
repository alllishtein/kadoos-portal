import type { NotificationCategory } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { getSmsProviderSelection } from "@/lib/providers/sms";
import { NOTIFICATION_CATALOG } from "@/lib/services/notifications/catalog";
import { NotificationServiceError } from "@/lib/services/notifications/errors";
import { hasNotificationAdminAccess } from "@/lib/services/notifications/permissions";

import { isDeliveryRetryable } from "./dto";
import { findActiveTemplate, findDeliveryById } from "./repository";
import {
  ensureMaskedDestination,
  scrubErrorMessage,
  scrubVariables,
} from "./scrub";

const SENSITIVE_CATEGORIES = new Set<NotificationCategory>([
  "PAYROLL",
  "FINANCE",
]);

export type DeliveryAttemptHistoryEntry = {
  attemptNumber: number;
  /** Only the latest attempt retains error text (no per-attempt log table). */
  isLatest: boolean;
  status: string | null;
  error: string | null;
  recordedAt: string | null;
};

export type DeliveryDetailResponse = {
  delivery: {
    id: string;
    notificationId: string;
    status: string;
    channel: string;
    provider: string | null;
    providerMessageId: string | null;
    destination: string | null;
    attemptCount: number;
    maxAttempts: number;
    nextAttemptAt: string | null;
    sentAt: string | null;
    lastError: string | null;
    createdAt: string;
    updatedAt: string;
    retryable: boolean;
  };
  notification: {
    id: string;
    eventKey: string;
    category: string;
    title: string;
    /** Omitted for SMS and sensitive categories — never raw SMS body. */
    preview: string | null;
    href: string | null;
    entityType: string | null;
    entityId: string | null;
    recipientUserId: string;
    createdAt: string;
    updatedAt: string;
  };
  template: {
    id: string;
    eventKey: string;
    channel: string;
    locale: string;
    subject: string | null;
    titleTemplate: string | null;
    /** bodyTemplate omitted for SMS / sensitive categories. */
    bodyTemplate: string | null;
    isActive: boolean;
  } | null;
  variables: Record<string, string | number>;
  attemptHistory: DeliveryAttemptHistoryEntry[];
  timestamps: {
    createdAt: string;
    updatedAt: string;
    nextAttemptAt: string | null;
    sentAt: string | null;
  };
  /** Env-configured SMS selection (no secrets). Null for non-SMS deliveries. */
  smsConfig: {
    primary: string;
    fallback: string | null;
    active: string;
  } | null;
};

async function assertDeliveryAdmin(actor: Actor): Promise<void> {
  if (!(await hasNotificationAdminAccess(actor))) {
    throw new NotificationServiceError("FORBIDDEN", "FORBIDDEN");
  }
}

function buildAttemptHistory(row: {
  attemptCount: number;
  status: string;
  lastError: string | null;
  updatedAt: Date;
  sentAt: Date | null;
}): DeliveryAttemptHistoryEntry[] {
  const count = Math.max(0, row.attemptCount);
  if (count === 0) {
    return [
      {
        attemptNumber: 0,
        isLatest: true,
        status: row.status,
        error: scrubErrorMessage(row.lastError),
        recordedAt: row.updatedAt.toISOString(),
      },
    ];
  }

  const history: DeliveryAttemptHistoryEntry[] = [];
  for (let i = 1; i <= count; i += 1) {
    const isLatest = i === count;
    history.push({
      attemptNumber: i,
      isLatest,
      status: isLatest ? row.status : "RETRIED",
      error: isLatest ? scrubErrorMessage(row.lastError) : null,
      recordedAt: isLatest
        ? (row.sentAt ?? row.updatedAt).toISOString()
        : null,
    });
  }
  return history;
}

function previewForDelivery(args: {
  channel: string;
  category: NotificationCategory;
  title: string;
  body: string;
}): string | null {
  if (args.channel === "SMS") return null;
  if (SENSITIVE_CATEGORIES.has(args.category)) {
    return args.title.slice(0, 120);
  }
  // Email / in-app: title only — never full body text in this API.
  return args.title.slice(0, 200);
}

/**
 * Single delivery detail for SUPER_ADMIN. Never returns raw contacts,
 * provider secrets, full SMS bodies, or unsanitized payloads.
 */
export async function getDeliveryDetail(
  actor: Actor,
  id: string,
): Promise<DeliveryDetailResponse> {
  await assertDeliveryAdmin(actor);

  if (!id?.trim()) {
    throw new NotificationServiceError("VALIDATION", "VALIDATION");
  }

  const row = await findDeliveryById(id.trim());
  if (!row) {
    throw new NotificationServiceError("NOT_FOUND", "NOT_FOUND");
  }

  const notification = row.notification;
  const catalog = NOTIFICATION_CATALOG[notification.eventKey];
  const allowedVars = catalog?.requiredVars ?? [];

  const payload =
    notification.payload &&
    typeof notification.payload === "object" &&
    !Array.isArray(notification.payload)
      ? (notification.payload as Record<string, unknown>)
      : {};

  const variables = scrubVariables(payload.vars, allowedVars);

  const templateRow = await findActiveTemplate({
    eventKey: notification.eventKey,
    channel: row.channel,
  });

  const sensitive =
    SENSITIVE_CATEGORIES.has(notification.category) || row.channel === "SMS";

  const template = templateRow
    ? {
        id: templateRow.id,
        eventKey: templateRow.eventKey,
        channel: templateRow.channel,
        locale: templateRow.locale,
        subject: templateRow.subject,
        titleTemplate: templateRow.titleTemplate,
        bodyTemplate: sensitive ? null : templateRow.bodyTemplate,
        isActive: templateRow.isActive,
      }
    : null;

  return {
    delivery: {
      id: row.id,
      notificationId: row.notificationId,
      status: row.status,
      channel: row.channel,
      provider: row.provider,
      providerMessageId: row.providerMessageId,
      destination: ensureMaskedDestination(row.channel, row.destination),
      attemptCount: row.attemptCount,
      maxAttempts: row.maxAttempts,
      nextAttemptAt: row.nextAttemptAt?.toISOString() ?? null,
      sentAt: row.sentAt?.toISOString() ?? null,
      lastError: scrubErrorMessage(row.lastError),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      retryable: isDeliveryRetryable(row),
    },
    notification: {
      id: notification.id,
      eventKey: notification.eventKey,
      category: notification.category,
      title: notification.title,
      preview: previewForDelivery({
        channel: row.channel,
        category: notification.category,
        title: notification.title,
        body: notification.body,
      }),
      href: notification.href,
      entityType: notification.entityType,
      entityId: notification.entityId,
      recipientUserId: notification.recipientUserId,
      createdAt: notification.createdAt.toISOString(),
      updatedAt: notification.updatedAt.toISOString(),
    },
    template,
    variables,
    attemptHistory: buildAttemptHistory(row),
    timestamps: {
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      nextAttemptAt: row.nextAttemptAt?.toISOString() ?? null,
      sentAt: row.sentAt?.toISOString() ?? null,
    },
    smsConfig:
      row.channel === "SMS"
        ? (() => {
            const selection = getSmsProviderSelection();
            return {
              primary: selection.primary,
              fallback: selection.fallback,
              active: selection.active,
            };
          })()
        : null,
  };
}
