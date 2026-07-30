import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DeliveriesExportLink } from "@/components/notifications/deliveries-export-link";
import { DeliveriesRecoverActions } from "@/components/notifications/delivery-actions";
import { DeliveriesFilters } from "@/components/notifications/deliveries-filters";
import { DeliveriesSummary } from "@/components/notifications/deliveries-summary";
import { DeliveriesTable } from "@/components/notifications/deliveries-table";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listDeliveries } from "@/lib/services/notifications/deliveries/queries";
import { getDeliverySummary } from "@/lib/services/notifications/deliveries/summary";
import {
  hasNotificationAdminAccess,
} from "@/lib/services/notifications/permissions";
import { listTemplates } from "@/lib/services/notifications/templates";

export const metadata: Metadata = { title: "تحویل اعلان‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function NotificationDeliveriesPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasNotificationAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;

  const [list, summary, templates] = await Promise.all([
    listDeliveries(actor, params),
    getDeliverySummary(actor, params),
    listTemplates(actor),
  ]);

  const filterValues = {
    status: list.filters.status,
    channel: list.filters.channel,
    provider: list.filters.provider,
    eventKey: list.filters.eventKey,
    templateId: list.filters.templateId,
    from: list.filters.from,
    to: list.filters.to,
    pageSize: list.pageSize,
  };

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="NOTIFICATIONS · DELIVERIES"
        title="تحویل اعلان‌ها"
        dwgNo="NTF-DLV"
        description={`${list.total.toLocaleString("fa-IR")} ردیف در بازه انتخاب‌شده`}
      />

      <Alert tone="info" title="عملیات محدود">
        تلاش مجدد فقط برای FAILED، لغو فقط برای PENDING، و بازیابی فقط برای
        SENDING کهنه مجاز است.
      </Alert>

      <div className="flex flex-wrap gap-2">
        <DeliveriesExportLink values={filterValues} />
      </div>

      <DeliveriesSummary summary={summary} />
      <DeliveriesRecoverActions />
      <DeliveriesFilters values={filterValues} templates={templates} />
      <DeliveriesTable
        items={list.items}
        total={list.total}
        page={list.page}
        values={filterValues}
      />
    </div>
  );
}
