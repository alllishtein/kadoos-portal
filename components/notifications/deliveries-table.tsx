import Link from "next/link";
import type { NotificationChannel, NotificationEventKey } from "@prisma/client";

import { DeliveryStatusBadge } from "@/components/notifications/delivery-status-badge";
import { Alert } from "@/components/ui/alert";
import {
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";
import type { DeliveryListItem } from "@/lib/services/notifications/deliveries/dto";
import type { DeliveriesFilterValues } from "@/components/notifications/deliveries-filters";

type Props = {
  items: DeliveryListItem[];
  total: number;
  page: number;
  values: DeliveriesFilterValues;
};

function formatCreatedAt(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(iso));
}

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

function hrefFor(values: DeliveriesFilterValues, page: number): string {
  const query = new URLSearchParams();
  if (values.status) query.set("status", values.status);
  if (values.channel) query.set("channel", values.channel);
  if (values.provider) query.set("provider", values.provider);
  if (values.eventKey) query.set("eventKey", values.eventKey);
  if (values.templateId) query.set("templateId", values.templateId);
  query.set("from", values.from);
  query.set("to", values.to);
  query.set("pageSize", String(values.pageSize));
  if (page > 1) query.set("page", String(page));
  return `/admin/notifications/deliveries?${query.toString()}`;
}

export function DeliveriesTable({ items, total, page, values }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="تحویلی نیست">
        در بازه و فیلتر انتخاب‌شده هیچ ردیف تحویلی یافت نشد.
      </Alert>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / values.pageSize));
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;
  const from = total === 0 ? 0 : (page - 1) * values.pageSize + 1;
  const to = Math.min(page * values.pageSize, total);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[960px] text-sm">
          <thead>
            <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                زمان ایجاد
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                وضعیت
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                کانال
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                ارائه‌دهنده
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                رویداد / قالب
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                مقصد
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                تلاش‌ها
              </th>
              <th className="px-3 py-2 font-mono text-[10px] font-normal">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={item.id}
                className="border-b border-ink/10 align-top hover:bg-paper-dim/40"
              >
                <td
                  className="whitespace-nowrap px-3 py-3 text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  {formatCreatedAt(item.createdAt)}
                </td>
                <td className="px-3 py-3">
                  <DeliveryStatusBadge status={item.status} />
                </td>
                <td className="px-3 py-3 text-xs">
                  {channelLabel(item.channel)}
                </td>
                <td
                  className="px-3 py-3 font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                  dir="ltr"
                >
                  {item.provider ?? "—"}
                </td>
                <td className="px-3 py-3">
                  <p className="font-medium">{eventLabel(item.eventKey)}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-ink-soft">
                    {item.title}
                  </p>
                </td>
                <td
                  className="px-3 py-3 font-mono text-xs"
                  data-latin-nums="true"
                  dir="ltr"
                >
                  {item.destination ?? "—"}
                </td>
                <td
                  className="whitespace-nowrap px-3 py-3 font-mono text-xs"
                  data-latin-nums="true"
                >
                  {item.attemptCount}/{item.maxAttempts}
                  {item.retryable ? (
                    <span className="ms-1 text-signal">· retry</span>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <Link
                    href={`/admin/notifications/deliveries/${item.id}`}
                    className="text-xs underline-offset-2 hover:underline"
                  >
                    جزئیات
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total > values.pageSize || page > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
          <p className="text-ink-soft" data-latin-nums="true">
            {from.toLocaleString("fa-IR")}–{to.toLocaleString("fa-IR")} از{" "}
            {total.toLocaleString("fa-IR")}
          </p>
          <div className="flex gap-2">
            {hasPrevious ? (
              <Link
                href={hrefFor(values, page - 1)}
                className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
              >
                قبلی
              </Link>
            ) : (
              <span className="border border-ink/10 px-3 py-1.5 text-ink-soft/50">
                قبلی
              </span>
            )}
            {hasNext ? (
              <Link
                href={hrefFor(values, page + 1)}
                className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
              >
                بعدی
              </Link>
            ) : (
              <span className="border border-ink/10 px-3 py-1.5 text-ink-soft/50">
                بعدی
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
