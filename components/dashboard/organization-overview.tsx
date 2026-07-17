import { DashboardCard } from "@/components/dashboard/dashboard-card";
import type { DashboardOrganizationOverview } from "@/lib/services/dashboard/organizations";

type Props = {
  overview: DashboardOrganizationOverview;
};

export function OrganizationOverview({ overview }: Props) {
  return (
    <div
      role="group"
      aria-label="شاخص‌های سازمانی"
      className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
    >
      <DashboardCard
        code="S-01"
        label="کل شرکت‌ها"
        value={overview.totalCompanies}
      />
      <DashboardCard
        code="S-02"
        label="شرکت‌های فعال"
        value={overview.activeCompanies}
      />
      <DashboardCard
        code="S-03"
        label="کل پروژه‌ها"
        value={overview.totalProjects}
      />
      <DashboardCard
        code="S-04"
        label="پروژه‌های فعال"
        value={overview.activeProjects}
      />
      <DashboardCard
        code="S-05"
        label="کارکنان تخصیص‌یافته"
        value={overview.assignedEmployees}
      />
    </div>
  );
}
