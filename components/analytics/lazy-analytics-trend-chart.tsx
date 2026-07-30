"use client";

import dynamic from "next/dynamic";

import type { AnalyticsTrendPoint } from "@/lib/services/analytics/types";
import { ChartSkeleton } from "@/components/dashboard/charts/chart-shell";

const AnalyticsTrendChartDynamic = dynamic(
  () =>
    import("./analytics-trend-chart").then((mod) => ({
      default: mod.AnalyticsTrendChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton className="h-64" /> },
);

type Props = {
  points: AnalyticsTrendPoint[];
  granularity: "hour" | "day";
};

export function LazyAnalyticsTrendChart(props: Props) {
  return <AnalyticsTrendChartDynamic {...props} />;
}
