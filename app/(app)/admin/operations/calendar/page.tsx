import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OperationsCalendarFilters } from "@/components/operations/calendar/calendar-filters";
import {
  OperationsCalendarViews,
  type CalendarEventView,
} from "@/components/operations/calendar/calendar-views";
import { UnscheduledMissionsPanel } from "@/components/operations/calendar/unscheduled-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  getOperationsCalendar,
  listOperationsCalendarOptions,
} from "@/lib/services/operations/calendar/queries";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
} from "@/lib/services/operations/permissions";
import {
  getPersianDateParts,
  shiftPersianMonth,
} from "@/lib/utils/persian-date";

export const metadata: Metadata = { title: "تقویم عملیات" };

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
  return `/admin/operations/calendar?${query.toString()}`;
}

export default async function OperationsCalendarPage({
  searchParams,
}: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor)) && !(await hasSiteVisitAccess(actor))) {
    redirect("/dashboard");
  }
  const showMissions = await hasMissionAccess(actor);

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
  const [calendar, options] = await Promise.all([
    getOperationsCalendar(actor, values),
    listOperationsCalendarOptions(actor),
  ]);
  const previous = shiftPersianMonth(year, month, -1);
  const next = shiftPersianMonth(year, month, 1);
  const view = params.view === "list" ? "list" : "month";
  const title = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(calendar.range.from);
  const eventViews: CalendarEventView[] = calendar.events.map((event) => ({
    ...event,
    scheduledAt: event.scheduledAt.toISOString(),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OPERATIONS CALENDAR"
          title="تقویم عملیات"
          dwgNo="OPS-P5-01"
          description="نمای ماهانه مأموریت‌ها و بازدیدهای کارگاهی"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/operations/reports"
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          گزارش‌های عملیات
        </Link>
      </div>

      <OperationsCalendarFilters
        values={values}
        projects={options.projects}
        inspectors={options.inspectors}
      />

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
        <h2 className="text-base font-bold">{title}</h2>
        <div className="flex gap-1">
          <Link
            href={calendarHref({ ...values, view: "month" }, year, month)}
            className={`border px-3 py-1.5 text-sm ${
              view === "month" ? "border-blueprint bg-blueprint text-paper" : "border-ink/25"
            }`}
          >
            ماهانه
          </Link>
          <Link
            href={calendarHref({ ...values, view: "list" }, year, month)}
            className={`border px-3 py-1.5 text-sm ${
              view === "list" ? "border-blueprint bg-blueprint text-paper" : "border-ink/25"
            }`}
          >
            فهرست
          </Link>
        </div>
      </div>

      <OperationsCalendarViews
        events={eventViews}
        from={calendar.range.from.toISOString()}
        to={calendar.range.to.toISOString()}
        view={view}
      />

      {showMissions ? (
        <UnscheduledMissionsPanel items={calendar.unscheduledMissions} />
      ) : null}
    </div>
  );
}
