import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { FinanceCounters } from "@/lib/services/financial/queries";

type Props = {
  counters: FinanceCounters;
};

function formatMoney(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

export function FinanceOverview({ counters }: Props) {
  return (
    <DashboardKpiGrid label="شاخص‌های مالی" columns={5}>
      <DashboardCard
        code="F-01"
        label="درآمد ماه"
        value={formatMoney(counters.monthlyIncome)}
        tone="positive"
        featured
      />
      <DashboardCard
        code="F-02"
        label="هزینه ماه"
        value={formatMoney(counters.monthlyExpense)}
        tone="warning"
      />
      <DashboardCard
        code="F-03"
        label="خالص ماه"
        value={formatMoney(counters.monthlyNet)}
        tone={counters.monthlyNet >= 0 ? "emphasis" : "warning"}
      />
      <DashboardCard
        code="F-04"
        label="چک‌های در انتظار"
        value={counters.pendingChecksCount}
        detail={`${formatMoney(counters.pendingChecksAmount)} تومان`}
        tone="info"
      />
      <DashboardCard
        code="F-05"
        label="چک ۷ روز آینده"
        value={counters.dueSoonChecksCount}
        tone={counters.dueSoonChecksCount > 0 ? "warning" : "muted"}
      />
    </DashboardKpiGrid>
  );
}
