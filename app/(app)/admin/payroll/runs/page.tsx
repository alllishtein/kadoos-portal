import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RunFilters } from "@/components/payroll/run-filters";
import { RunTable } from "@/components/payroll/run-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listPeriods } from "@/lib/services/payroll/periods";
import {
  hasPayrollAdminAccess,
  canGeneratePayroll,
} from "@/lib/services/payroll/permissions";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";

export const metadata: Metadata = { title: "اجراهای حقوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function PayrollRunsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;
  const pageSize = 20;

  const [list, periods] = await Promise.all([
    listPayrollRuns(actor, {
      page: String(page),
      pageSize: String(pageSize),
      periodId: params.periodId,
      status: params.status,
    }),
    listPeriods(actor, { page: "1", pageSize: "100" }),
  ]);

  const totalPages = Math.max(1, Math.ceil(list.total / pageSize));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="اجراهای حقوق"
          dwgNo="PAY-04"
          description={`${list.total} اجرا`}
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/payroll"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            بازگشت
          </Link>
          {canGeneratePayroll(user.role) ? (
            <Link
              href="/admin/payroll/runs/new"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              اجرای جدید
            </Link>
          ) : null}
        </div>
      </div>

      <RunFilters
        periodId={params.periodId}
        status={params.status}
        periods={periods.items.map((p) => ({
          id: p.id,
          label: p.label,
          year: p.year,
          month: p.month,
        }))}
      />

      <RunTable runs={list.items} />

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
          <p className="text-ink-soft" data-latin-nums="true">
            صفحه {page} از {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={`/admin/payroll/runs?page=${page - 1}${
                  params.periodId ? `&periodId=${params.periodId}` : ""
                }${params.status ? `&status=${params.status}` : ""}`}
                className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
              >
                قبلی
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={`/admin/payroll/runs?page=${page + 1}${
                  params.periodId ? `&periodId=${params.periodId}` : ""
                }${params.status ? `&status=${params.status}` : ""}`}
                className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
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
