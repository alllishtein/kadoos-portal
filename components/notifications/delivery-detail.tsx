import Link from "next/link";
import type { NotificationChannel, NotificationEventKey } from "@prisma/client";

import { DeliveryStatusBadge } from "@/components/notifications/delivery-status-badge";
import { Alert } from "@/components/ui/alert";
import {
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";
import type { DeliveryDetailResponse } from "@/lib/services/notifications/deliveries/detail";

type Props = {
  detail: DeliveryDetailResponse;
};

function formatAt(iso: string | null): string {
  if (!iso) return "—";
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

export function DeliveryDetail({ detail }: Props) {
  const { delivery, notification, template, variables, attemptHistory, timestamps } =
    detail;

  const variableEntries = Object.entries(variables);
  const timeline = [
    { label: "ایجاد", at: timestamps.createdAt },
    { label: "آخرین به‌روزرسانی", at: timestamps.updatedAt },
    { label: "زمان‌بندی تلاش بعدی", at: timestamps.nextAttemptAt },
    { label: "ارسال موفق", at: timestamps.sentAt },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="border border-ink/20 p-4">
        <p className="font-mono text-[10px] tracking-widest text-line">
          {"// TIMELINE"}
        </p>
        <ol className="mt-3 flex flex-col gap-2">
          {timeline.map((row) => (
            <li
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/10 pb-2 text-sm last:border-b-0"
            >
              <span className="text-ink-soft">{row.label}</span>
              <span
                className="font-mono text-xs text-ink"
                data-latin-nums="true"
              >
                {formatAt(row.at)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border border-ink/20 p-4">
        <p className="font-mono text-[10px] tracking-widest text-line">
          {"// ATTEMPT HISTORY"}
        </p>
        {attemptHistory.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">تاریخی ثبت نشده است.</p>
        ) : (
          <ol className="mt-3 flex flex-col gap-3">
            {attemptHistory.map((attempt) => (
              <li
                key={`${attempt.attemptNumber}-${attempt.isLatest ? "latest" : "past"}`}
                className="border border-ink/10 bg-paper-dim/30 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-mono text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    #{attempt.attemptNumber}
                  </span>
                  {attempt.status ? (
                    <DeliveryStatusBadge status={attempt.status} />
                  ) : null}
                  {attempt.isLatest ? (
                    <span className="text-[10px] text-line">آخرین</span>
                  ) : null}
                </div>
                <p
                  className="mt-2 text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  {formatAt(attempt.recordedAt)}
                </p>
                {attempt.error ? (
                  <p
                    className="mt-2 font-mono text-xs text-signal"
                    dir="ltr"
                    data-latin-nums="true"
                  >
                    {attempt.error}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
        <p className="mt-3 text-[11px] text-ink-soft">
          تاریخچه تلاش‌ها از شمارنده فعلی ساخته می‌شود؛ خطای کامل فقط برای آخرین
          تلاش موجود است.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-ink/20 p-4">
          <p className="font-mono text-[10px] tracking-widest text-line">
            {"// DELIVERY"}
          </p>
          <dl className="mt-3 flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-xs text-ink-soft">کانال</dt>
              <dd>{channelLabel(delivery.channel)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">ارائه‌دهنده</dt>
              <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
                {delivery.provider ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">شناسه پیام ارائه‌دهنده</dt>
              <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
                {delivery.providerMessageId ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">مقصد (ماسک‌شده)</dt>
              <dd className="font-mono text-xs" dir="ltr" data-latin-nums="true">
                {delivery.destination ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-soft">آخرین خطا (پالایش‌شده)</dt>
              <dd
                className="font-mono text-xs text-signal"
                dir="ltr"
                data-latin-nums="true"
              >
                {delivery.lastError ?? "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="border border-ink/20 p-4">
          <p className="font-mono text-[10px] tracking-widest text-line">
            {"// TEMPLATE"}
          </p>
          {template ? (
            <dl className="mt-3 flex flex-col gap-3 text-sm">
              <div>
                <dt className="text-xs text-ink-soft">رویداد</dt>
                <dd>{eventLabel(template.eventKey)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">کانال قالب</dt>
                <dd>{channelLabel(template.channel)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">موضوع</dt>
                <dd>{template.subject ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">عنوان قالب</dt>
                <dd>{template.titleTemplate ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-soft">متن قالب</dt>
                <dd className="whitespace-pre-wrap text-xs text-ink-soft">
                  {template.bodyTemplate ??
                    "برای پیامک / رویدادهای حساس نمایش داده نمی‌شود."}
                </dd>
              </div>
              <div>
                <Link
                  href="/admin/notifications/templates"
                  className="text-xs underline"
                >
                  مدیریت قالب‌ها
                </Link>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              قالب فعال برای این رویداد/کانال یافت نشد.
            </p>
          )}
        </section>
      </div>

      <section className="border border-ink/20 p-4">
        <p className="font-mono text-[10px] tracking-widest text-line">
          {"// VARIABLES"}
        </p>
        {variableEntries.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            متغیر مجاز برای نمایش وجود ندارد.
          </p>
        ) : (
          <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {variableEntries.map(([key, value]) => (
              <div key={key} className="border border-ink/10 px-3 py-2">
                <dt className="font-mono text-[10px] text-ink-soft" dir="ltr">
                  {key}
                </dt>
                <dd className="mt-1 text-sm" data-latin-nums="true">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <Alert tone="info" title="حریم خصوصی" className="mt-4">
          payload خام، متن کامل پیامک‌های حساس، و اطلاعات تماس خام در این صفحه
          نمایش داده نمی‌شود.
        </Alert>
      </section>

      {(notification.href || notification.preview) && (
        <section className="border border-ink/20 p-4">
          <p className="font-mono text-[10px] tracking-widest text-line">
            {"// NOTIFICATION"}
          </p>
          {notification.preview ? (
            <p className="mt-3 text-sm text-ink-soft">{notification.preview}</p>
          ) : null}
          {notification.href ? (
            <Link
              href={notification.href}
              className="mt-3 inline-block text-sm underline"
            >
              مشاهده موجودیت مرتبط
            </Link>
          ) : null}
        </section>
      )}
    </div>
  );
}
