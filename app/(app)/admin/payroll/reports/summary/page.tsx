import type { PayrollRunStatus } from "@prisma/client";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PayrollExportLinks } from "@/components/payroll/reports/export-links";
import {
  PayrollReportFilters,
  type PayrollReportFilterValues,
} from "@/components/payroll/reports/report-filters";
import { PayrollSummaryCards } from "@/components/payroll/reports/summary-cards";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import {
  hasPayrollAdminAccess,
  canExportPayroll,
} from "@/lib/services/payroll/permissions";
import {
  getPayrollSummary,
  listPayrollReportEmployees,
} from "@/lib/services/payroll/reports/summary";

export const metadata: Metadata = { title: "خلاصه حقوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function PayrollSummaryPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");
  const params = await searchParams;
  const filters: PayrollReportFilterValues = {
    year: params.year || undefined,
    month: params.month || undefined,
    status: params.status || undefined,
    employeeId: params.employeeId || undefined,
  };
  const [summary, employees] = await Promise.all([
    getPayrollSummary(actor, filters),
    listPayrollReportEmployees(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL SUMMARY"
          title="خلاصه حقوق"
          dwgNo="PAY-RPT-01"
          description="تجمیع از ردیف‌های ثابت اجرای حقوق"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll/reports"
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          گزارش تاریخی
        </Link>
      </div>

      <PayrollReportFilters
        action="/admin/payroll/reports/summary"
        values={filters}
        employees={employees}
      />

      {canExportPayroll(user.role) ? (
        <PayrollExportLinks
          values={filters}
          exports={[
            {
              path: "/api/admin/payroll/reports/export/summary",
              label: "خروجی خلاصه CSV",
            },
            {
              path: "/api/admin/payroll/reports/export/lines",
              label: "خروجی ردیف‌ها CSV",
            },
          ]}
        />
      ) : null}

      <PayrollSummaryCards summary={summary} />

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full text-sm">
          <thead className="bg-paper-dim text-ink-soft">
            <tr>
              <th className="px-3 py-2 text-start font-medium">وضعیت</th>
              <th className="px-3 py-2 text-start font-medium">تعداد اجرا</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(summary.statusBreakdown).length === 0 ? (
              <tr>
                <td colSpan={2} className="px-3 py-6 text-center text-ink-soft">
                  داده‌ای یافت نشد.
                </td>
              </tr>
            ) : (
              Object.entries(summary.statusBreakdown).map(([status, count]) => (
                <tr key={status} className="border-t border-ink/10">
                  <td className="px-3 py-2">
                    {
                      PAYROLL_RUN_STATUS_LABELS_FA[
                        status as PayrollRunStatus
                      ]
                    }
                  </td>
                  <td className="px-3 py-2" data-latin-nums="true">
                    {count}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
