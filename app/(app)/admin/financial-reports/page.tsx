import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
} from "@/lib/constants/finance";
import { requireAuth } from "@/lib/auth/session";
import {
  canAccessFinancialReports,
} from "@/lib/services/financial/permissions";
import { getFinanceReports } from "@/lib/services/financial/reports";
import type { ExpenseCategory, IncomeCategory } from "@prisma/client";

export const metadata: Metadata = { title: "گزارش‌های مالی" };

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

export default async function FinancialReportsPage() {
  const user = await requireAuth();
  if (!canAccessFinancialReports(user.role)) redirect("/admin/financial");

  const reports = await getFinanceReports({ id: user.id, role: user.role });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="REPORTS"
          title="گزارش‌های مالی"
          dwgNo="FIN-R1"
          description="فقط مدیر ارشد — بدون خروجی فایل در این نسخه."
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/financial"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت به دفتر
        </Link>
      </div>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// BY MONTH"}</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-start text-xs text-ink-soft">
                <th className="py-2">ماه</th>
                <th className="py-2">درآمد</th>
                <th className="py-2">هزینه</th>
                <th className="py-2">خالص</th>
              </tr>
            </thead>
            <tbody>
              {reports.byMonth.map((row) => (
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
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="border border-ink/20 p-4">
          <h2 className="font-mono text-[10px] text-ink-soft">{"// INCOME CAT"}</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {reports.byIncomeCategory.map((row) => (
              <li key={row.category} className="flex justify-between gap-2">
                <span>
                  {INCOME_CATEGORY_LABELS_FA[row.category as IncomeCategory] ??
                    row.category}
                </span>
                <span className="font-mono" data-latin-nums="true">
                  {money(row.total)}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="border border-ink/20 p-4">
          <h2 className="font-mono text-[10px] text-ink-soft">{"// EXPENSE CAT"}</h2>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {reports.byExpenseCategory.map((row) => (
              <li key={row.category} className="flex justify-between gap-2">
                <span>
                  {EXPENSE_CATEGORY_LABELS_FA[row.category as ExpenseCategory] ??
                    row.category}
                </span>
                <span className="font-mono" data-latin-nums="true">
                  {money(row.total)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// BY COMPANY"}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {reports.byCompany.map((row) => (
            <li
              key={`${row.companyId ?? row.label}`}
              className="flex flex-wrap justify-between gap-2 border-b border-ink/10 py-2"
            >
              <span>{row.label}</span>
              <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                +{money(row.income)} / −{money(row.expense)}
              </span>
            </li>
          ))}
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
                <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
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
