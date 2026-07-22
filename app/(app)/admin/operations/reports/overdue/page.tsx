import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  OperationsExportLinks,
  OperationsReportFilters,
  type OperationsReportFilterValues,
} from "@/components/operations/reports/report-filters";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";
import { listOperationsCalendarOptions } from "@/lib/services/operations/calendar/queries";
import { getOverdueMissions } from "@/lib/services/operations/reports/overdue";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
} from "@/lib/services/operations/permissions";
import { formatPersianDate } from "@/lib/utils/persian-date";

export const metadata: Metadata = { title: "مأموریت‌های معوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function OverdueMissionsPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor)) && !(await hasSiteVisitAccess(actor))) {
    redirect("/dashboard");
  }
  const showMissions = await hasMissionAccess(actor);
  const params = await searchParams;
  const filters: OperationsReportFilterValues = {
    year: params.year,
    month: params.month,
    inspectorId: params.inspectorId,
  };
  const [report, options] = await Promise.all([
    getOverdueMissions(actor, filters),
    listOperationsCalendarOptions(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OVERDUE MISSIONS"
          title="مأموریت‌های معوق"
          dwgNo="OPS-RPT-02"
          description={`${report.total} مأموریت نیازمند پیگیری`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/operations/reports"
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          بازگشت به گزارش‌ها
        </Link>
      </div>

      <OperationsReportFilters
        action="/admin/operations/reports/overdue"
        values={filters}
        projects={[]}
        inspectors={options.inspectors}
      />
      {showMissions ? (
        <OperationsExportLinks
          values={filters}
          exports={[
            {
              path: "/api/admin/operations/reports/export/overdue",
              label: "خروجی مأموریت‌های معوق CSV",
            },
          ]}
        />
      ) : null}

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-paper-dim/70">
            <tr>
              <th className="px-3 py-2 text-start font-medium">سازمان مقصد</th>
              <th className="px-3 py-2 text-start font-medium">شرکت</th>
              <th className="px-3 py-2 text-start font-medium">وضعیت</th>
              <th className="px-3 py-2 text-start font-medium">تاریخ برنامه</th>
              <th className="px-3 py-2 text-start font-medium">روز تأخیر</th>
            </tr>
          </thead>
          <tbody>
            {report.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-ink-soft">
                  مأموریت معوقی در این بازه نیست.
                </td>
              </tr>
            ) : (
              report.items.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">
                    <Link
                      href={`/admin/missions/${item.id}`}
                      className="hover:underline"
                    >
                      {MISSION_AGENCY_LABELS_FA[item.agency]}
                    </Link>
                  </td>
                  <td className="px-3 py-2">
                    {item.company?.name ?? item.companyLabel ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    {FIELD_MISSION_STATUS_LABELS_FA[item.status]}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {item.scheduledAt
                      ? formatPersianDate(item.scheduledAt)
                      : "—"}
                  </td>
                  <td className="px-3 py-2 font-mono">{item.overdueDays}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
