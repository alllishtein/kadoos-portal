"use client";

import dynamic from "next/dynamic";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartSkeleton } from "./chart-shell";

/**
 * Client-only lazy bridge so recharts stays out of the server bundle
 * and is not requested for roles that never mount this island.
 */
const TicketTrendChartDynamic = dynamic(
  () =>
    import("./ticket-trend-chart").then((mod) => ({
      default: mod.TicketTrendChart,
    })),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

type Props = {
  series: ChartReadySeries;
};

export function LazyTicketTrendChart({ series }: Props) {
  return <TicketTrendChartDynamic series={series} />;
}
