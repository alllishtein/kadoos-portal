"use client";

import dynamic from "next/dynamic";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartSkeleton } from "./chart-shell";

const TodayActivityChartDynamic = dynamic(
  () =>
    import("./today-activity-chart").then((mod) => ({
      default: mod.TodayActivityChart,
    })),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

type Props = {
  series: ChartReadySeries;
};

export function LazyTodayActivityChart({ series }: Props) {
  return <TodayActivityChartDynamic series={series} />;
}
