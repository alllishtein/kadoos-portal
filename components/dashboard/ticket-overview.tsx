import { DashboardCard } from "@/components/dashboard/dashboard-card";
import type { DashboardTicketOverview } from "@/lib/services/dashboard/tickets";

type Props = {
  overview: DashboardTicketOverview;
};

export function TicketOverview({ overview }: Props) {
  const breachedDetail = "سررسید گذشته (دارای موعد SLA)";
  const atRiskDetail = "کمتر از ۲۰٪ زمان SLA باقی‌مانده";

  if (overview.mode === "agent") {
    return (
      <div
        role="group"
        aria-label="شاخص‌های تیکت‌های من"
        className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4"
      >
        <DashboardCard
          code="T-01"
          label="تیکت‌های ایجادشده توسط من"
          value={overview.myTickets}
        />
        <DashboardCard
          code="T-02"
          label="تیکت‌های ارجاع‌شده به من"
          value={overview.assignedTickets}
        />
        <DashboardCard
          code="T-03"
          label="تیکت‌های نقض‌شده من"
          value={overview.overdueAssignedTickets}
          detail={breachedDetail}
        />
        <DashboardCard
          code="T-04"
          label="تیکت‌های در خطر من"
          value={overview.atRiskAssignedTickets}
          detail={atRiskDetail}
        />
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="شاخص‌های تیکت"
      className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    >
      <DashboardCard
        code="T-01"
        label="کل تیکت‌ها"
        value={overview.totalTickets}
      />
      <DashboardCard
        code="T-02"
        label="تیکت‌های باز"
        value={overview.openTickets}
      />
      <DashboardCard
        code="T-03"
        label="تیکت‌های نقض‌شده"
        value={overview.overdueTickets}
        detail={breachedDetail}
      />
      <DashboardCard
        code="T-04"
        label="تیکت‌های در خطر"
        value={overview.atRiskTickets}
        detail={atRiskDetail}
      />
      <DashboardCard
        code="T-05"
        label="ایجادشده در این ماه"
        value={overview.createdThisMonth}
      />
    </div>
  );
}
