import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CheckCalendarFilters } from "@/components/financial/calendar/calendar-filters";
import {
  CheckCalendarViews,
  type CheckCalendarEventView,
} from "@/components/financial/calendar/calendar-views";
import { CheckOverduePanel } from "@/components/financial/calendar/overdue-panel";
import { ForecastBucketCards } from "@/components/financial/forecast/bucket-cards";
import { ForecastCheckList } from "@/components/financial/forecast/check-list";
import { ForecastPayrollPanel } from "@/components/financial/forecast/payroll-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getCheckCalendar } from "@/lib/services/financial/calendar";
import { getCashflowForecast } from "@/lib/services/financial/forecast";
import { hasFinanceAccess } from "@/lib/services/financial/permissions";
import {
  getPersianDateParts,
  shiftPersianMonth,
} from "@/lib/utils/persian-date";

export const metadata: Metadata = { title: "پیش‌بینی نقدینگی" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function calendarHref(
  values: Record<string, string | undefined>,
  year: number,
  month: number,
) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value && !["year", "month"].includes(key)) query.set(key, value);
  }
  query.set("year", String(year));
  query.set("month", String(month));
  return `/admin/financial/forecast?${query.toString()}`;
}

export default async function FinancialForecastPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  // Same convention as /admin/financial and /admin/analytics.
  if (!(await hasFinanceAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const current = getPersianDateParts(new Date());
  const requestedYear = Number(params.year);
  const requestedMonth = Number(params.month);
  const year =
    Number.isInteger(requestedYear) &&
    requestedYear >= 1300 &&
    requestedYear <= 1600
      ? requestedYear
      : current.year;
  const month =
    Number.isInteger(requestedMonth) &&
    requestedMonth >= 1 &&
    requestedMonth <= 12
      ? requestedMonth
      : current.month;
  const values = {
    ...params,
    year: String(year),
    month: String(month),
  };
  const view = params.view === "list" ? "list" : "month";

  const [forecast, calendar] = await Promise.all([
    getCashflowForecast(actor),
    getCheckCalendar(actor, values),
  ]);

  const previous = shiftPersianMonth(year, month, -1);
  const next = shiftPersianMonth(year, month, 1);
  const monthTitle = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(calendar.range.from);

  const checkViews: CheckCalendarEventView[] = calendar.events.map((event) => ({
    ...event,
    checkDueDate: event.checkDueDate.toISOString(),
  }));
  const overdueViews: CheckCalendarEventView[] = calendar.overdue.map(
    (event) => ({
      ...event,
      checkDueDate: event.checkDueDate.toISOString(),
    }),
  );

  const serializedChecks = forecast.checks.map((row) => ({
    ...row,
    checkDueDate: row.checkDueDate.toISOString(),
  }));
  const serializedPayroll =
    forecast.payroll === null
      ? null
      : forecast.payroll.map((row) => ({
          ...row,
          endDate: row.endDate.toISOString(),
        }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="CASHFLOW FORECAST"
          title="پیش‌بینی نقدینگی و تقویم چک"
          dwgNo="FIN-CF-01"
          description="جمع تعهدات شناخته‌شده در افق ۹۰ روز — بدون مدل پیش‌بینی آماری"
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
            href="/admin/financial-reports"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            گزارش‌ها
          </Link>
        </div>
      </div>

      <ForecastBucketCards buckets={forecast.buckets} />

      <ForecastCheckList
        checks={serializedChecks}
        bucket="overdue"
        title="سررسید گذشته (چک)"
        emptyLabel="چک سررسید گذشته‌ای در افق پیش‌بینی نیست."
      />

      <ForecastCheckList
        checks={serializedChecks.filter((c) => c.bucket !== "overdue")}
        title="چک‌های پیش‌رو (۰–۹۰ روز)"
        emptyLabel="چک پیش‌رویی در افق ۹۰ روز نیست."
      />

      {serializedPayroll != null ? (
        <ForecastPayrollPanel payroll={serializedPayroll} />
      ) : null}

      <section className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">تقویم چک</h2>
        <CheckCalendarFilters values={values} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-ink/20 py-3">
          <div className="flex gap-2">
            <Link
              href={calendarHref(values, previous.year, previous.month)}
              className="border border-ink/25 px-3 py-1.5 text-sm"
            >
              ماه قبل
            </Link>
            <Link
              href={calendarHref(values, next.year, next.month)}
              className="border border-ink/25 px-3 py-1.5 text-sm"
            >
              ماه بعد
            </Link>
          </div>
          <h3 className="text-base font-bold">{monthTitle}</h3>
          <div className="flex gap-1">
            <Link
              href={calendarHref({ ...values, view: "month" }, year, month)}
              className={`border px-3 py-1.5 text-sm ${
                view === "month"
                  ? "border-blueprint bg-blueprint text-paper"
                  : "border-ink/25"
              }`}
            >
              ماهانه
            </Link>
            <Link
              href={calendarHref({ ...values, view: "list" }, year, month)}
              className={`border px-3 py-1.5 text-sm ${
                view === "list"
                  ? "border-blueprint bg-blueprint text-paper"
                  : "border-ink/25"
              }`}
            >
              فهرست
            </Link>
          </div>
        </div>

        <CheckCalendarViews
          events={checkViews}
          from={calendar.range.from.toISOString()}
          to={calendar.range.to.toISOString()}
          view={view}
        />

        <CheckOverduePanel items={overdueViews} />
      </section>
    </div>
  );
}
