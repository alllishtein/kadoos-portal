import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import {
  PAYROLL_PERIOD_STATUS_LABELS_FA,
  PAYROLL_RUN_STATUS_LABELS_FA,
} from "@/lib/constants/payroll";
import type { DashboardPayrollOverview } from "@/lib/services/dashboard/payroll";

type Props = {
  overview: DashboardPayrollOverview;
};

function amount(value: string): string {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

export function PayrollOverview({ overview }: Props) {
  const period = overview.latestPeriod;
  const run = overview.latestRun;
  const paymentLabel = !run
    ? "بدون اجرا"
    : run.paid
      ? "پرداخت‌شده"
      : "پرداخت‌نشده";

  return (
    <DashboardKpiGrid label="شاخص‌های حقوق و دستمزد" columns={6}>
      <DashboardCard
        code="P-01"
        label="آخرین دوره"
        value={period?.label ?? "بدون دوره"}
        detail={
          period
            ? `${period.year}/${period.month} · ${PAYROLL_PERIOD_STATUS_LABELS_FA[period.status]}`
            : undefined
        }
        tone="emphasis"
        featured
      />
      <DashboardCard
        code="P-02"
        label="آخرین وضعیت اجرا"
        value={
          run ? PAYROLL_RUN_STATUS_LABELS_FA[run.status] : "بدون اجرا"
        }
        detail={run?.runNumber}
        tone="info"
      />
      <DashboardCard
        code="P-03"
        label="کارکنان فعال"
        value={overview.activeEmployeeCount}
        detail={
          run ? `${run.employeeCount} نفر در آخرین اجرا` : undefined
        }
        tone="default"
      />
      <DashboardCard
        code="P-04"
        label="جمع ناخالص"
        value={run ? amount(run.grossTotal) : "۰"}
        detail={run?.currency}
        tone="muted"
      />
      <DashboardCard
        code="P-05"
        label="جمع خالص"
        value={run ? amount(run.netTotal) : "۰"}
        detail={run?.currency}
        tone="positive"
      />
      <DashboardCard
        code="P-06"
        label="وضعیت پرداخت"
        value={paymentLabel}
        tone={run?.paid ? "positive" : run ? "warning" : "muted"}
      />
    </DashboardKpiGrid>
  );
}
