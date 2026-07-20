"use client";

import dynamic from "next/dynamic";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartSkeleton } from "./chart-shell";

const PayrollTrendChartDynamic = dynamic(
  () =>
    import("./payroll-trend-chart").then((mod) => ({
      default: mod.PayrollTrendChart,
    })),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

type Props = {
  series: ChartReadySeries;
};

export function LazyPayrollTrendChart({ series }: Props) {
  return <PayrollTrendChartDynamic series={series} />;
}
