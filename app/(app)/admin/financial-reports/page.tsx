import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { FinanceExportLinks } from "@/components/financial/export-links";
import { FinanceReportFilters } from "@/components/financial/report-filters";
import { SectionHeader } from "@/components/ui/section-header";
import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
} from "@/lib/constants/finance";
import { requireAuth } from "@/lib/auth/session";
import {
  hasFinanceAccess,
  canExportFinance,
} from "@/lib/services/financial/permissions";
import { getFinanceReports } from "@/lib/services/financial/reports";
import type { ExpenseCategory, IncomeCategory } from "@prisma/client";

export const metadata: Metadata = { title: "گزارش‌های مالی" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

export default async function FinancialReportsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasFinanceAccess(actor))) redirect("/admin/financial");

  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== ""),
  );

  const reports = await getFinanceReports(
    { id: user.id, role: user.role },
    filters,
  );

  const formValues = {
    from: filters.from ?? (reports.filters.isDefaultRange ? undefined : reports.filters.from),
    to: filters.to ?? (reports.filters.isDefaultRange ? undefined : reports.filters.to),
    type: filters.type ?? reports.filters.type,
    category: filters.category ?? reports.filters.category,
    status: filters.status ?? reports.filters.status,
    source: filters.source ?? reports.filters.source,
  };

  // Prefer URL params for export so default-range pages omit from/to (shared default).
  const exportValues = {
    from: filters.from,
    to: filters.to,
    type: filters.type,
    category: filters.category,
    status: filters.status,
    source: filters.source,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="REPORTS"
          title="گزارش‌های مالی"
          dwgNo="FIN-R1"
          description={
            reports.filters.isDefaultRange
              ? "بازه پیش‌فرض: ۱۲ ماه اخیر. خروجی CSV با همان فیلترها."
              : `بازه ${reports.filters.from} تا ${reports.filters.to}`
          }
          className="border-b-0 pb-0"
        />
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/financial"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            دفتر مالی
          </Link>
          <Link
            href="/admin/financial/forecast"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            پیش‌بینی نقدینگی
          </Link>
        </div>
      </div>

      <FinanceReportFilters values={formValues} />

      {canExportFinance(user.role) ? (
        <FinanceExportLinks
          values={exportValues}
          exports={[
            {
              path: "/api/admin/financial/reports/export/summary",
              label: "خروجی خلاصه CSV",
            },
            {
              path: "/api/admin/financial/reports/export/transactions",
              label: "خروجی تراکنش‌ها CSV",
            },
          ]}
        />
      ) : null}

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// BY MONTH"}</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-start text-xs text-ink-soft">
                <th className="py-2">ماه (جلالی)</th>
                <th className="py-2">درآمد</th>
                <th className="py-2">هزینه</th>
                <th className="py-2">خالص</th>
              </tr>
            </thead>
            <tbody>
              {reports.byMonth.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-3 text-ink-soft">
                    تراکنشی در این بازه نیست.
                  </td>
                </tr>
              ) : (
                reports.byMonth.map((row) => (
                  <tr key={row.month} className="border-b border-ink/10">
                    <td className="py-2 font-mono" data-latin-nums="true">
                      {row.month}
                    </td>
                    <td className="py-2" data-latin-nums="true">
                      {money(row.income)}
                    </td>
                    <td className="py-2" data-latin-nums="true">
                      {money(row.expense)}
                    </td>
                    <td className="py-2 font-medium" data-latin-nums="true">
                      {money(row.income - row.expense)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="border border-ink/20 p-4">
          <h2 className="font-mono text-[10px] text-ink-soft">{"// INCOME CAT"}</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {reports.byIncomeCategory.length === 0 ? (
              <li className="text-ink-soft">موردی نیست.</li>
            ) : (
              reports.byIncomeCategory.map((row) => (
                <li key={row.category} className="flex justify-between gap-2">
                  <span>
                    {INCOME_CATEGORY_LABELS_FA[row.category as IncomeCategory] ??
                      row.category}
                  </span>
                  <span className="font-mono" data-latin-nums="true">
                    {money(row.total)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
        <section className="border border-ink/20 p-4">
          <h2 className="font-mono text-[10px] text-ink-soft">{"// EXPENSE CAT"}</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {reports.byExpenseCategory.length === 0 ? (
              <li className="text-ink-soft">موردی نیست.</li>
            ) : (
              reports.byExpenseCategory.map((row) => (
                <li key={row.category} className="flex justify-between gap-2">
                  <span>
                    {EXPENSE_CATEGORY_LABELS_FA[row.category as ExpenseCategory] ??
                      row.category}
                  </span>
                  <span className="font-mono" data-latin-nums="true">
                    {money(row.total)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// BY COMPANY"}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {reports.byCompany.length === 0 ? (
            <li className="text-ink-soft">موردی نیست.</li>
          ) : (
            reports.byCompany.map((row) => (
              <li
                key={`${row.companyId ?? row.label}`}
                className="flex flex-wrap justify-between gap-2 border-b border-ink/10 py-2"
              >
                <span>{row.label}</span>
                <span
                  className="font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  +{money(row.income)} / −{money(row.expense)}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// BY PROJECT"}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {reports.byProject.length === 0 ? (
            <li className="text-ink-soft">پروژه‌ای ثبت نشده.</li>
          ) : (
            reports.byProject.map((row) => (
              <li
                key={row.projectId ?? row.label}
                className="flex flex-wrap justify-between gap-2 border-b border-ink/10 py-2"
              >
                <span>{row.label}</span>
                <span
                  className="font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  +{money(row.income)} / −{money(row.expense)}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// PENDING CHECKS"}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {reports.pendingChecks.length === 0 ? (
            <li className="text-ink-soft">چک معلقی نیست.</li>
          ) : (
            reports.pendingChecks.map((row) => (
              <li key={row.id} className="flex flex-wrap justify-between gap-2">
                <Link href={`/admin/financial/${row.id}`} className="underline">
                  <span className="font-mono text-xs" data-latin-nums="true">
                    {row.transactionNumber}
                  </span>
                  {row.companyLabel ? ` — ${row.companyLabel}` : ""}
                </Link>
                <span className="font-mono text-xs" data-latin-nums="true">
                  {money(row.amount)}
                  {row.checkDueDate
                    ? ` · ${new Intl.DateTimeFormat("fa-IR").format(new Date(row.checkDueDate))}`
                    : ""}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
