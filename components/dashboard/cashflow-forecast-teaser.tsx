import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { CashflowForecastTeaser } from "@/lib/services/financial/forecast";

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

type Props = {
  teaser: CashflowForecastTeaser;
};

/** Renders Stage 1 `overview.cashflowForecast` — no extra ACL. */
export function CashflowForecastTeaserCard({ teaser }: Props) {
  return (
    <div
      role="group"
      aria-label="پیش‌بینی نقدینگی"
      className="flex flex-col gap-3 border border-dashed border-line/50 bg-line/[0.06] p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-ink">پیش‌بینی نقدینگی</p>
        <p className="font-mono text-[10px] tracking-wider text-line">
          {"// CASHFLOW"}
        </p>
      </div>
      <DashboardKpiGrid label="پیش‌بینی نقدینگی" columns={4}>
        <DashboardCard
          code="CF-T1"
          label="خالص ۳۰ روز"
          value={money(teaser.next30Net)}
          tone={teaser.next30Net >= 0 ? "positive" : "warning"}
        />
        <DashboardCard
          code="CF-T2"
          label="خالص سررسید گذشته"
          value={money(teaser.overdueNet)}
          tone={teaser.overdueNet < 0 ? "warning" : "muted"}
        />
        <DashboardCard
          code="CF-T3"
          label="چک‌های پیش‌رو"
          value={String(teaser.pendingChecksCount)}
          tone="info"
        />
        <DashboardCard
          code="CF-T4"
          label="چک سررسید گذشته"
          value={String(teaser.overdueChecksCount)}
          tone={teaser.overdueChecksCount > 0 ? "warning" : "default"}
        />
      </DashboardKpiGrid>
      {teaser.upcomingPayrollCount != null ? (
        <p className="text-xs text-ink-soft">
          اجرای حقوق در افق:{" "}
          <span className="font-mono" data-latin-nums="true">
            {teaser.upcomingPayrollCount}
          </span>
        </p>
      ) : null}
      <Link
        href={teaser.href}
        className="self-start border border-ink/20 bg-paper px-3 py-1.5 text-xs font-medium underline-offset-4 transition-colors hover:border-line hover:bg-line/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueprint"
      >
        پیش‌بینی نقدینگی و تقویم چک
      </Link>
    </div>
  );
}
