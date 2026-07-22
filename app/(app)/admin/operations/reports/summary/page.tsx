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
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";
import { listOperationsCalendarOptions } from "@/lib/services/operations/calendar/queries";
import { getOperationsBreakdown } from "@/lib/services/operations/reports/breakdown";
import { getOperationsSummary } from "@/lib/services/operations/reports/summary";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
} from "@/lib/services/operations/permissions";

export const metadata: Metadata = { title: "خلاصه عملیات" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function OperationsSummaryPage({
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
    projectId: params.projectId,
    inspectorId: params.inspectorId,
  };
  const [summary, breakdown, options] = await Promise.all([
    getOperationsSummary(actor, filters),
    getOperationsBreakdown(actor, filters),
    listOperationsCalendarOptions(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OPERATIONS SUMMARY"
          title="خلاصه عملیات"
          dwgNo="OPS-RPT-01"
          description="تجمیع مأموریت‌ها، بازدیدها، پروژه‌ها و بار کاری"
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
        action="/admin/operations/reports/summary"
        values={filters}
        projects={options.projects}
        inspectors={options.inspectors}
      />
      {showMissions ? (
        <OperationsExportLinks
          values={filters}
          exports={[
            {
              path: "/api/admin/operations/reports/export/summary",
              label: "خروجی خلاصه CSV",
            },
            {
              path: "/api/admin/operations/reports/export/workload",
              label: "خروجی بار کاری CSV",
            },
          ]}
        />
      ) : null}

      <div className="grid border border-ink/20 md:grid-cols-4">
        {[
          ["مأموریت", summary.missions.total],
          ["اتمام مأموریت", `${summary.missions.completionRate}%`],
          ["بازدید", summary.siteVisits.total],
          ["بستن بازدید", `${summary.siteVisits.closureRate}%`],
        ].map(([label, value], index) => (
          <div
            key={String(label)}
            className={`p-4 ${index < 3 ? "border-b border-ink/15 md:border-b-0 md:border-e" : ""}`}
          >
            <p className="text-xs text-ink-soft">{label}</p>
            <p className="mt-2 font-mono text-xl" data-latin-nums="true">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <BreakdownTable
          title="وضعیت مأموریت"
          rows={Object.entries(summary.missions.byStatus).map(
            ([key, value]) => [
              (FIELD_MISSION_STATUS_LABELS_FA as Record<string, string>)[key] ??
                key,
              value ?? 0,
            ],
          )}
        />
        <BreakdownTable
          title="وضعیت بازدید"
          rows={Object.entries(summary.siteVisits.byStatus).map(
            ([key, value]) => [
              (SITE_VISIT_STATUS_LABELS_FA as Record<string, string>)[key] ??
                key,
              value ?? 0,
            ],
          )}
        />
        <BreakdownTable
          title="مأموریت بر اساس سازمان مقصد"
          rows={Object.entries(breakdown.byAgency).map(([key, value]) => [
            (MISSION_AGENCY_LABELS_FA as Record<string, string>)[key] ?? key,
            value ?? 0,
          ])}
        />
        <BreakdownTable
          title="بازدید بر اساس رشته"
          rows={Object.entries(breakdown.byDiscipline).map(([key, value]) => [
            (VISIT_DISCIPLINE_LABELS_FA as Record<string, string>)[key] ?? key,
            value ?? 0,
          ])}
        />
      </div>

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-paper-dim/70">
            <tr>
              <th className="px-3 py-2 text-start font-medium">پروژه</th>
              <th className="px-3 py-2 text-start font-medium">کد</th>
              <th className="px-3 py-2 text-start font-medium">تعداد بازدید</th>
            </tr>
          </thead>
          <tbody>
            {breakdown.projects.map((project) => (
              <tr key={project.projectId} className="border-t border-ink/10">
                <td className="px-3 py-2">{project.projectName}</td>
                <td className="px-3 py-2 font-mono text-xs">
                  {project.projectCode ?? "—"}
                </td>
                <td className="px-3 py-2 font-mono">{project.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-paper-dim/70">
            <tr>
              <th className="px-3 py-2 text-start font-medium">بازرس</th>
              <th className="px-3 py-2 text-start font-medium">مأموریت</th>
              <th className="px-3 py-2 text-start font-medium">بازدید</th>
              <th className="px-3 py-2 text-start font-medium">بازدید باز</th>
            </tr>
          </thead>
          <tbody>
            {breakdown.inspectorWorkload.map((row) => (
              <tr key={row.inspectorId} className="border-t border-ink/10">
                <td className="px-3 py-2">{row.inspectorName}</td>
                <td className="px-3 py-2 font-mono">{row.missionCount}</td>
                <td className="px-3 py-2 font-mono">{row.siteVisitCount}</td>
                <td className="px-3 py-2 font-mono">{row.openSiteVisitCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BreakdownTable({
  title,
  rows,
}: {
  title: string;
  rows: Array<[string, number]>;
}) {
  return (
    <section className="border border-ink/20">
      <h2 className="border-b border-ink/20 bg-paper-dim/60 px-3 py-2 text-sm font-semibold">
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="p-4 text-sm text-ink-soft">داده‌ای نیست.</p>
      ) : (
        <dl className="divide-y divide-ink/10 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between px-3 py-2">
              <dt>{label}</dt>
              <dd className="font-mono">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
