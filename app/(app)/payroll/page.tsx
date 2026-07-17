import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listMyPayrollHistory } from "@/lib/services/payroll/employee/queries";
import { PayrollServiceError } from "@/lib/services/payroll/errors";

export const metadata: Metadata = { title: "سوابق حقوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function formatAmount(value: string) {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

function pageHref(
  page: number,
  filters: { year?: string; month?: string },
) {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.year) params.set("year", filters.year);
  if (filters.month) params.set("month", filters.month);
  return `/payroll?${params.toString()}`;
}

export default async function EmployeePayrollPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const params = await searchParams;

  let history;
  try {
    history = await listMyPayrollHistory(
      { id: user.id, role: user.role },
      {
        page: params.page,
        pageSize: "20",
        year: params.year || undefined,
        month: params.month || undefined,
      },
    );
  } catch (error) {
    if (error instanceof PayrollServiceError) {
      if (error.code === "FORBIDDEN") redirect("/dashboard");
      if (error.code === "VALIDATION") redirect("/payroll");
    }
    throw error;
  }

  const totalPages = Math.max(1, Math.ceil(history.total / history.pageSize));

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="EMPLOYEE PAYROLL"
        title="سوابق حقوق من"
        dwgNo="PAY-SELF-01"
        description={`${history.total} فیش پرداخت‌شده`}
      />

      <form
        action="/payroll"
        className="grid gap-3 border border-ink/20 p-3 sm:grid-cols-[1fr_1fr_auto]"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-soft">سال شمسی</span>
          <input
            name="year"
            inputMode="numeric"
            defaultValue={params.year ?? ""}
            placeholder="مثال: ۱۴۰۵"
            className="border border-ink/20 bg-paper px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-ink-soft">ماه</span>
          <input
            name="month"
            inputMode="numeric"
            defaultValue={params.month ?? ""}
            placeholder="۱ تا ۱۲"
            className="border border-ink/20 bg-paper px-3 py-2"
          />
        </label>
        <button
          type="submit"
          className="self-end border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
      </form>

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-paper-dim text-ink-soft">
            <tr>
              <th className="px-3 py-2 text-start font-medium">دوره</th>
              <th className="px-3 py-2 text-start font-medium">شماره اجرا</th>
              <th className="px-3 py-2 text-start font-medium">ناخالص</th>
              <th className="px-3 py-2 text-start font-medium">خالص</th>
              <th className="px-3 py-2 text-start font-medium">وضعیت</th>
              <th className="px-3 py-2 text-start font-medium">جزئیات</th>
            </tr>
          </thead>
          <tbody>
            {history.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-ink-soft">
                  فیش پرداخت‌شده‌ای یافت نشد.
                </td>
              </tr>
            ) : (
              history.items.map((line) => (
                <tr key={line.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">{line.run.period.label}</td>
                  <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                    {line.run.runNumber}
                  </td>
                  <td className="px-3 py-2" data-latin-nums="true">
                    {formatAmount(line.grossAmount)} {line.currency}
                  </td>
                  <td className="px-3 py-2 font-medium" data-latin-nums="true">
                    {formatAmount(line.netAmount)} {line.currency}
                  </td>
                  <td className="px-3 py-2">پرداخت‌شده</td>
                  <td className="px-3 py-2">
                    <Link
                      href={`/payroll/${line.id}`}
                      prefetch={false}
                      className="text-blueprint underline underline-offset-4"
                    >
                      مشاهده
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border border-ink/20 px-3 py-2 text-sm">
          <span data-latin-nums="true">
            صفحه {history.page} از {totalPages}
          </span>
          <div className="flex gap-2">
            {history.page > 1 ? (
              <Link
                href={pageHref(history.page - 1, params)}
                className="border border-ink/25 px-3 py-1.5"
              >
                قبلی
              </Link>
            ) : null}
            {history.page < totalPages ? (
              <Link
                href={pageHref(history.page + 1, params)}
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
