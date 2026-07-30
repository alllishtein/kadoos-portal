import Link from "next/link";

import type { DeliveriesFilterValues } from "@/components/notifications/deliveries-filters";

const EXPORT_PATH = "/api/admin/notifications/deliveries/export";

type Props = {
  values: DeliveriesFilterValues;
};

export function DeliveriesExportLink({ values }: Props) {
  const query = new URLSearchParams();
  if (values.status) query.set("status", values.status);
  if (values.channel) query.set("channel", values.channel);
  if (values.provider) query.set("provider", values.provider);
  if (values.eventKey) query.set("eventKey", values.eventKey);
  if (values.templateId) query.set("templateId", values.templateId);
  if (values.from) query.set("from", values.from);
  if (values.to) query.set("to", values.to);
  const suffix = query.size > 0 ? `?${query.toString()}` : "";

  return (
    <Link
      href={`${EXPORT_PATH}${suffix}`}
      prefetch={false}
      className="border border-blueprint px-3 py-2 text-sm text-blueprint hover:bg-paper-dim"
    >
      خروجی CSV
    </Link>
  );
}
