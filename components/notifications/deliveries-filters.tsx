import Link from "next/link";
import type { NotificationEventKey, NotificationTemplate } from "@prisma/client";

import {
  DELIVERY_ADMIN_CHANNELS,
  NOTIFICATION_CHANNEL_LABELS_FA,
  NOTIFICATION_DELIVERY_STATUS_LABELS_FA,
  NOTIFICATION_EVENT_LABELS_FA,
} from "@/lib/constants/notifications";

export type DeliveriesFilterValues = {
  status?: string;
  channel?: string;
  provider?: string;
  eventKey?: string;
  templateId?: string;
  from: string;
  to: string;
  pageSize: number;
};

type Props = {
  values: DeliveriesFilterValues;
  templates: Array<
    Pick<NotificationTemplate, "id" | "eventKey" | "channel" | "locale">
  >;
};

const STATUS_OPTIONS = Object.keys(
  NOTIFICATION_DELIVERY_STATUS_LABELS_FA,
) as Array<keyof typeof NOTIFICATION_DELIVERY_STATUS_LABELS_FA>;

const EVENT_OPTIONS = Object.keys(
  NOTIFICATION_EVENT_LABELS_FA,
) as NotificationEventKey[];

export function DeliveriesFilters({ values, templates }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-2 xl:grid-cols-4"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت
        <select
          name="status"
          defaultValue={values.status ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {NOTIFICATION_DELIVERY_STATUS_LABELS_FA[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        کانال
        <select
          name="channel"
          defaultValue={values.channel ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {DELIVERY_ADMIN_CHANNELS.map((channel) => (
            <option key={channel} value={channel}>
              {NOTIFICATION_CHANNEL_LABELS_FA[channel]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        ارائه‌دهنده
        <input
          name="provider"
          defaultValue={values.provider ?? ""}
          placeholder="melipayamak / smtp / …"
          className="h-9 border border-ink/25 bg-paper px-2 font-mono text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        رویداد
        <select
          name="eventKey"
          defaultValue={values.eventKey ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه رویدادها</option>
          {EVENT_OPTIONS.map((eventKey) => (
            <option key={eventKey} value={eventKey}>
              {NOTIFICATION_EVENT_LABELS_FA[eventKey]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft md:col-span-2">
        قالب
        <select
          name="templateId"
          defaultValue={values.templateId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه قالب‌ها</option>
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {NOTIFICATION_EVENT_LABELS_FA[template.eventKey]} ·{" "}
              {NOTIFICATION_CHANNEL_LABELS_FA[template.channel]} (
              {template.locale})
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="from"
          defaultValue={values.from}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="to"
          defaultValue={values.to}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تعداد در صفحه
        <select
          name="pageSize"
          defaultValue={String(values.pageSize)}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="10">۱۰</option>
          <option value="25">۲۵</option>
          <option value="50">۵۰</option>
        </select>
      </label>

      <div className="flex items-end gap-2 xl:col-span-3">
        <button
          type="submit"
          className="border border-ink/30 bg-paper-dim px-4 py-2 text-sm"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/notifications/deliveries"
          className="px-2 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
