import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { OperationsCounters } from "@/lib/services/operations/counters";

type Props = {
  counters: OperationsCounters;
  showMissions: boolean;
};

export function OperationsOverview({ counters, showMissions }: Props) {
  if (!showMissions) {
    return (
      <DashboardKpiGrid label="شاخص‌های عملیات روزانه" columns={2}>
        <DashboardCard
          code="O-03"
          label="بازدیدهای پیش‌رو"
          value={counters.upcomingSiteVisits}
          tone="emphasis"
          featured
        />
      </DashboardKpiGrid>
    );
  }

  return (
    <DashboardKpiGrid label="شاخص‌های عملیات روزانه" columns={5}>
      <DashboardCard
        code="O-01"
        label="مأموریت‌های فعال"
        value={counters.activeMissions}
        tone="emphasis"
        featured
      />
      <DashboardCard
        code="O-02"
        label="مأموریت‌های من"
        value={counters.myMissions}
        tone="info"
      />
      <DashboardCard
        code="O-03"
        label="بازدیدهای پیش‌رو"
        value={counters.upcomingSiteVisits}
        tone="positive"
      />
      <DashboardCard
        code="O-04"
        label="تکمیل‌شده این ماه"
        value={counters.completedMissionsThisMonth}
        tone="muted"
      />
      <DashboardCard
        code="O-05"
        label="مأموریت‌های معوق"
        value={counters.overdueMissions}
        tone={counters.overdueMissions > 0 ? "warning" : "default"}
      />
    </DashboardKpiGrid>
  );
}
