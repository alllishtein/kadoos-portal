import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { DashboardOrganizationOverview } from "@/lib/services/dashboard/organizations";

type Props = {
  overview: DashboardOrganizationOverview;
};

export function OrganizationOverview({ overview }: Props) {
  return (
    <DashboardKpiGrid label="شاخص‌های سازمانی" columns={5}>
      <DashboardCard
        code="S-01"
        label="کل شرکت‌ها"
        value={overview.totalCompanies}
        tone="muted"
      />
      <DashboardCard
        code="S-02"
        label="شرکت‌های فعال"
        value={overview.activeCompanies}
        tone="positive"
        featured
      />
      <DashboardCard
        code="S-03"
        label="کل پروژه‌ها"
        value={overview.totalProjects}
        tone="info"
      />
      <DashboardCard
        code="S-04"
        label="پروژه‌های فعال"
        value={overview.activeProjects}
        tone="emphasis"
      />
      <DashboardCard
        code="S-05"
        label="کارکنان تخصیص‌یافته"
        value={overview.assignedEmployees}
        tone="default"
      />
    </DashboardKpiGrid>
  );
}
