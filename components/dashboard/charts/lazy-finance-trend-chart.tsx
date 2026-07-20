"use client";

import dynamic from "next/dynamic";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartSkeleton } from "./chart-shell";

const FinanceTrendChartDynamic = dynamic(
  () =>
    import("./finance-trend-chart").then((mod) => ({
      default: mod.FinanceTrendChart,
    })),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

type Props = {
  series: ChartReadySeries;
};

export function LazyFinanceTrendChart({ series }: Props) {
  return <FinanceTrendChartDynamic series={series} />;
}
