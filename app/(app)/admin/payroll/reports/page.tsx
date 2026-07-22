import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PayrollExportLinks } from "@/components/payroll/reports/export-links";
import {
  PayrollReportFilters,
  type PayrollReportFilterValues,
} from "@/components/payroll/reports/report-filters";
import { PayrollHistoryTable } from "@/components/payroll/reports/history-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  hasPayrollAdminAccess,
  canExportPayroll,
} from "@/lib/services/payroll/permissions";
import {
  getHistoricalPayrollReport,
  listPayrollReportEmployees,
} from "@/lib/services/payroll/reports/summary";

export const metadata: Metadata = { title: "گزارش‌های حقوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function normalized(
  params: Record<string, string | undefined>,
): PayrollReportFilterValues {
  return {
    year: params.year || undefined,
    month: params.month || undefined,
    status: params.status || undefined,
    employeeId: params.employeeId || undefined,
  };
}

function pageHref(page: number, filters: PayrollReportFilterValues) {
  const query = new URLSearchParams({ page: String(page) });
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }
  return `/admin/payroll/reports?${query.toString()}`;
}

export default async function PayrollReportsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");
  const params = await searchParams;
  const filters = normalized(params);

  const [history, employees] = await Promise.all([
    getHistoricalPayrollReport(actor, {
      ...filters,
      page: params.page || "1",
      pageSize: "20",
    }),
    listPayrollReportEmployees(actor),
  ]);
  const totalPages = Math.max(1, Math.ceil(history.total / history.pageSize));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL REPORTS"
          title="گزارش‌های حقوق"
          dwgNo="PAY-RPT-00"
          description={`${history.total} اجرای تاریخی`}
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/payroll/reports/summary"
            className="border border-ink/25 px-3 py-2 text-sm"
          >
            خلاصه حقوق
          </Link>
          <Link
            href="/admin/payroll/reports/advances"
            className="border border-ink/25 px-3 py-2 text-sm"
          >
            بازیافت مساعده
          </Link>
        </div>
      </div>

      <PayrollReportFilters
        action="/admin/payroll/reports"
        values={filters}
        employees={employees}
      />

      {canExportPayroll(user.role) ? (
        <PayrollExportLinks
          values={filters}
          exports={[
            {
              path: "/api/admin/payroll/reports/export/lines",
              label: "خروجی ردیف‌های حقوق CSV",
            },
          ]}
        />
      ) : null}

      <PayrollHistoryTable items={history.items} />

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border border-ink/20 px-3 py-2 text-sm">
          <span data-latin-nums="true">
            صفحه {history.page} از {totalPages}
          </span>
          <div className="flex gap-2">
            {history.page > 1 ? (
              <Link
                href={pageHref(history.page - 1, filters)}
                className="border border-ink/25 px-3 py-1.5"
              >
                قبلی
              </Link>
            ) : null}
            {history.page < totalPages ? (
              <Link
                href={pageHref(history.page + 1, filters)}
                className="border border-ink/25 px-3 py-1.5"
              >
                بعدی
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
