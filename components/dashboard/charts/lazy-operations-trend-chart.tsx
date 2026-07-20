"use client";

import dynamic from "next/dynamic";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartSkeleton } from "./chart-shell";

const OperationsTrendChartDynamic = dynamic(
  () =>
    import("./operations-trend-chart").then((mod) => ({
      default: mod.OperationsTrendChart,
    })),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

type Props = {
  series: ChartReadySeries;
};

export function LazyOperationsTrendChart({ series }: Props) {
  return <OperationsTrendChartDynamic series={series} />;
}
