import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdvanceRegisterTable } from "@/components/payroll/reports/advance-register-table";
import { PayrollExportLinks } from "@/components/payroll/reports/export-links";
import {
  PayrollReportFilters,
  type PayrollReportFilterValues,
} from "@/components/payroll/reports/report-filters";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  hasPayrollAdminAccess,
  canExportPayroll,
} from "@/lib/services/payroll/permissions";
import { getAdvanceRecoveryRegister } from "@/lib/services/payroll/reports/advances";
import { listPayrollReportEmployees } from "@/lib/services/payroll/reports/summary";

export const metadata: Metadata = { title: "گزارش بازیافت مساعده" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function pageHref(page: number, filters: PayrollReportFilterValues) {
  const query = new URLSearchParams({ page: String(page) });
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }
  return `/admin/payroll/reports/advances?${query.toString()}`;
}

export default async function AdvanceRecoveryReportPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");
  const params = await searchParams;
  const filters: PayrollReportFilterValues = {
    year: params.year || undefined,
    month: params.month || undefined,
    status: params.status || "PAID",
    employeeId: params.employeeId || undefined,
  };
  const [register, employees] = await Promise.all([
    getAdvanceRecoveryRegister(actor, {
      ...filters,
      page: params.page || "1",
      pageSize: "20",
    }),
    listPayrollReportEmployees(actor),
  ]);
  const totalPages = Math.max(1, Math.ceil(register.total / register.pageSize));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="ADVANCE RECOVERY"
          title="گزارش بازیافت مساعده"
          dwgNo="PAY-RPT-02"
          description={`${register.total} بازیافت ثبت‌شده در ردیف‌های حقوق`}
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
        action="/admin/payroll/reports/advances"
        values={filters}
        employees={employees}
      />

      {canExportPayroll(user.role) ? (
        <PayrollExportLinks
          values={filters}
          exports={[
            {
              path: "/api/admin/payroll/reports/export/advances",
              label: "خروجی بازیافت مساعده CSV",
            },
          ]}
        />
      ) : null}

      <AdvanceRegisterTable items={register.items} />

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border border-ink/20 px-3 py-2 text-sm">
          <span data-latin-nums="true">
            صفحه {register.page} از {totalPages}
          </span>
          <div className="flex gap-2">
            {register.page > 1 ? (
              <Link
                href={pageHref(register.page - 1, filters)}
                className="border border-ink/25 px-3 py-1.5"
              >
                قبلی
              </Link>
            ) : null}
            {register.page < totalPages ? (
              <Link
                href={pageHref(register.page + 1, filters)}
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
