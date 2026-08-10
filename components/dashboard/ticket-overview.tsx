import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { DashboardTicketOverview } from "@/lib/services/dashboard/tickets";

type Props = {
  overview: DashboardTicketOverview;
};

export function TicketOverview({ overview }: Props) {
  const breachedDetail = "سررسید گذشته (دارای موعد SLA)";
  const atRiskDetail = "کمتر از ۲۰٪ زمان SLA باقی‌مانده";

  if (overview.mode === "agent") {
    return (
      <DashboardKpiGrid label="شاخص‌های تیکت‌های من" columns={4}>
        <DashboardCard
          code="T-01"
          label="تیکت‌های ایجادشده توسط من"
          value={overview.myTickets}
          tone="info"
        />
        <DashboardCard
          code="T-02"
          label="تیکت‌های ارجاع‌شده به من"
          value={overview.assignedTickets}
          tone="emphasis"
          featured
        />
        <DashboardCard
          code="T-03"
          label="تیکت‌های نقض‌شده من"
          value={overview.overdueAssignedTickets}
          detail={breachedDetail}
          tone={overview.overdueAssignedTickets > 0 ? "warning" : "muted"}
        />
        <DashboardCard
          code="T-04"
          label="تیکت‌های در خطر من"
          value={overview.atRiskAssignedTickets}
          detail={atRiskDetail}
          tone={overview.atRiskAssignedTickets > 0 ? "warning" : "default"}
        />
      </DashboardKpiGrid>
    );
  }

  return (
    <DashboardKpiGrid label="شاخص‌های تیکت" columns={5}>
      <DashboardCard
        code="T-01"
        label="کل تیکت‌ها"
        value={overview.totalTickets}
        tone="muted"
      />
      <DashboardCard
        code="T-02"
        label="تیکت‌های باز"
        value={overview.openTickets}
        tone="emphasis"
        featured
      />
      <DashboardCard
        code="T-03"
        label="تیکت‌های نقض‌شده"
        value={overview.overdueTickets}
        detail={breachedDetail}
        tone={overview.overdueTickets > 0 ? "warning" : "muted"}
      />
      <DashboardCard
        code="T-04"
        label="تیکت‌های در خطر"
        value={overview.atRiskTickets}
        detail={atRiskDetail}
        tone={overview.atRiskTickets > 0 ? "warning" : "default"}
      />
      <DashboardCard
        code="T-05"
        label="ایجادشده در این ماه"
        value={overview.createdThisMonth}
        tone="positive"
      />
    </DashboardKpiGrid>
  );
}
