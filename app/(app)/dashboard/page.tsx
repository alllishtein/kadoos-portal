import type { Metadata } from "next";

import { MyDayStrip } from "@/components/dashboard/my-day-strip";
import { LazyFinanceTrendChart } from "@/components/dashboard/charts/lazy-finance-trend-chart";
import { LazyOperationsTrendChart } from "@/components/dashboard/charts/lazy-operations-trend-chart";
import { LazyPayrollTrendChart } from "@/components/dashboard/charts/lazy-payroll-trend-chart";
import { LazyTicketTrendChart } from "@/components/dashboard/charts/lazy-ticket-trend-chart";
import { CashflowForecastTeaserCard } from "@/components/dashboard/cashflow-forecast-teaser";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { FinanceOverview } from "@/components/dashboard/finance-overview";
import { OrganizationOverview } from "@/components/dashboard/organization-overview";
import { OperationsOverview } from "@/components/dashboard/operations-overview";
import { PayrollOverview } from "@/components/dashboard/payroll-overview";
import { TasksOverview } from "@/components/dashboard/tasks-overview";
import { TicketOverview } from "@/components/dashboard/ticket-overview";
import { TodayActivityOverview } from "@/components/dashboard/today-activity-overview";
import { PipelineCounters } from "@/components/recruitment/admin/pipeline-counters";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { getDashboardOverview } from "@/lib/services/dashboard/overview";
import { getMyDaySnapshot } from "@/lib/services/dashboard/my-day";

export const metadata: Metadata = {
  title: "داشبورد",
};

export default async function DashboardPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  const [overview, myDay] = await Promise.all([
    getDashboardOverview(actor),
    getMyDaySnapshot(actor),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <SectionHeader
        eyebrow="DASHBOARD"
        title="داشبورد"
        dwgNo="DSH-01"
        description="نمای کلی فضای کاری شما."
      />

      <section aria-labelledby="dashboard-access-summary">
        <h2 id="dashboard-access-summary" className="sr-only">
          خلاصه دسترسی داشبورد
        </h2>
        <dl className="grid grid-cols-1 border border-ink/20 md:grid-cols-2">
          <div className="border-b border-ink/20 p-4 md:border-b-0 md:border-e">
            <dt className="text-sm text-ink-soft">
              <span
                className="mb-1 block font-mono text-[10px] tracking-wider"
                data-latin-nums="true"
                aria-hidden="true"
              >
                A-01
              </span>
              نقش فعلی
            </dt>
            <dd className="mt-2 text-base font-semibold text-ink">
              {ROLE_LABELS_FA[user.role]}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-sm text-ink-soft">
              <span
                className="mb-1 block font-mono text-[10px] tracking-wider"
                data-latin-nums="true"
                aria-hidden="true"
              >
                A-02
              </span>
              بخش‌های قابل مشاهده
            </dt>
            <dd className="mt-3">
              {overview.widgets.length > 0 ? (
                <ul
                  aria-label="فهرست بخش‌های قابل مشاهده"
                  className="flex flex-wrap gap-2"
                >
                  {overview.widgets.map((widget) => (
                    <li key={widget.id}>
                      <Badge>{widget.title}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-xs text-ink-soft">
                  بخش مدیریتی فعالی نیست.
                </span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {myDay ? <MyDayStrip snapshot={myDay} /> : null}

      {overview.widgets.map((widget) => {
        if (widget.id === "todayActivity" && overview.todayActivity) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
            >
              <TodayActivityOverview initial={overview.todayActivity} />
            </DashboardSection>
          );
        }
        if (widget.id === "tasks" && overview.tasks) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
              href={widget.href}
              linkLabel={widget.linkLabel}
            >
              <TasksOverview overview={overview.tasks} />
            </DashboardSection>
          );
        }
        if (widget.id === "organizations" && overview.organizations) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
            >
              <OrganizationOverview overview={overview.organizations} />
            </DashboardSection>
          );
        }
        if (widget.id === "tickets" && overview.tickets) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
            >
              <div className="flex flex-col gap-4">
                <TicketOverview overview={overview.tickets} />
                {overview.charts.tickets != null ? (
                  <LazyTicketTrendChart series={overview.charts.tickets} />
                ) : null}
              </div>
            </DashboardSection>
          );
        }
        if (widget.id === "operations" && overview.operations) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
              href={widget.href}
              linkLabel={widget.linkLabel}
            >
              <div className="flex flex-col gap-4">
                <OperationsOverview
                  counters={overview.operations.counters}
                  showMissions={overview.operations.showMissions}
                />
                {overview.charts.operations != null ? (
                  <LazyOperationsTrendChart
                    series={overview.charts.operations}
                  />
                ) : null}
              </div>
            </DashboardSection>
          );
        }
        if (widget.id === "finance" && overview.finance) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
              href={widget.href}
              linkLabel={widget.linkLabel}
            >
              <div className="flex flex-col gap-4">
                <FinanceOverview counters={overview.finance} />
                {overview.cashflowForecast ? (
                  <CashflowForecastTeaserCard
                    teaser={overview.cashflowForecast}
                  />
                ) : null}
                {overview.charts.finance != null ? (
                  <LazyFinanceTrendChart series={overview.charts.finance} />
                ) : null}
              </div>
            </DashboardSection>
          );
        }
        if (widget.id === "payroll" && overview.payroll) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
              href={widget.href}
              linkLabel={widget.linkLabel}
            >
              <div className="flex flex-col gap-4">
                <PayrollOverview overview={overview.payroll} />
                {overview.charts.payroll != null ? (
                  <LazyPayrollTrendChart series={overview.charts.payroll} />
                ) : null}
              </div>
            </DashboardSection>
          );
        }
        if (widget.id === "recruitment" && overview.recruitment) {
          return (
            <DashboardSection
              key={widget.id}
              title={widget.title}
              description={widget.description}
              href={widget.href}
              linkLabel={widget.linkLabel}
            >
              <div role="group" aria-label="شاخص‌های پایپ‌لاین جذب">
                <PipelineCounters counters={overview.recruitment} />
              </div>
            </DashboardSection>
          );
        }
        return null;
      })}

      {overview.widgets.length === 0 ? (
        <DashboardEmptyState
          title="نمای مدیریتی فعالی نیست"
          description="برای نقش فعلی شما هنوز شاخص مدیریتی اختصاصی تعریف نشده است."
        />
      ) : null}
    </div>
  );
}
