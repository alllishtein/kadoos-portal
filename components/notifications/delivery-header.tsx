import Link from "next/link";
import type {
  NotificationCategory,
  NotificationChannel,
  NotificationEventKey,
} from "@prisma/client";

import { DeliveryDetailActions } from "@/components/notifications/delivery-actions";
import { DeliveryStatusBadge } from "@/components/notifications/delivery-status-badge";
import {
  NOTIFICATION_CATEGORY_LABELS_FA,
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";
import type { DeliveryDetailResponse } from "@/lib/services/notifications/deliveries/detail";

type Props = {
  detail: DeliveryDetailResponse;
};

function eventLabel(eventKey: string): string {
  return (
    NOTIFICATION_EVENT_LABELS_FA[eventKey as NotificationEventKey] ?? eventKey
  );
}

function channelLabel(channel: string): string {
  return (
    NOTIFICATION_CHANNEL_LABELS_FA[channel as NotificationChannel] ?? channel
  );
}

function categoryLabel(category: string): string {
  return (
    NOTIFICATION_CATEGORY_LABELS_FA[category as NotificationCategory] ??
    category
  );
}

export function DeliveryHeader({ detail }: Props) {
  const { delivery, notification, smsConfig } = detail;

  return (
    <div className="flex flex-col gap-3 border border-ink/20 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <DeliveryStatusBadge status={delivery.status} />
            <span className="text-sm text-ink-soft">
              {channelLabel(delivery.channel)}
            </span>
            {delivery.retryable ? (
              <span className="border border-signal/40 bg-signal/10 px-2 py-0.5 text-[10px] text-signal">
                قابل تلاش مجدد
              </span>
            ) : null}
          </div>
          <h2 className="text-lg font-bold text-ink">
            {eventLabel(notification.eventKey)}
          </h2>
          <p className="text-sm text-ink-soft">{notification.title}</p>
        </div>
        <Link
          href="/admin/notifications/deliveries"
          className="text-sm text-ink-soft underline"
        >
          بازگشت به فهرست
        </Link>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="font-mono text-[10px] text-ink-soft">CATEGORY</dt>
          <dd>{categoryLabel(notification.category)}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-ink-soft">PROVIDER</dt>
          <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
            {delivery.provider ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-ink-soft">DESTINATION</dt>
          <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
            {delivery.destination ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] text-ink-soft">ATTEMPTS</dt>
          <dd data-latin-nums="true">
            {delivery.attemptCount}/{delivery.maxAttempts}
          </dd>
        </div>
        {smsConfig ? (
          <div className="sm:col-span-2 lg:col-span-4">
            <dt className="font-mono text-[10px] text-ink-soft">
              SMS CONFIG (ENV)
            </dt>
            <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
              primary={smsConfig.primary}
              {smsConfig.fallback
                ? ` · fallback=${smsConfig.fallback}`
                : " · fallback=off"}
              {" · "}
              active={smsConfig.active}
            </dd>
          </div>
        ) : null}
      </dl>

      <DeliveryDetailActions
        deliveryId={delivery.id}
        status={delivery.status}
        channel={delivery.channel}
        attemptCount={delivery.attemptCount}
        maxAttempts={delivery.maxAttempts}
      />
    </div>
  );
}
