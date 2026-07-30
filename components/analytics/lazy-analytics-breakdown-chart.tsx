"use client";

import dynamic from "next/dynamic";

import type { AnalyticsBreakdownRow } from "@/lib/services/analytics/types";
import { ChartSkeleton } from "@/components/dashboard/charts/chart-shell";

const AnalyticsBreakdownChartDynamic = dynamic(
  () =>
    import("./analytics-breakdown-chart").then((mod) => ({
      default: mod.AnalyticsBreakdownChart,
    })),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

type Props = {
  title: string;
  rows: AnalyticsBreakdownRow[];
  emptyLabel?: string;
};

export function LazyAnalyticsBreakdownChart(props: Props) {
  return <AnalyticsBreakdownChartDynamic {...props} />;
}
