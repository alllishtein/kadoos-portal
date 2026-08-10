"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import {
  ChartEmpty,
  chartAxisLine,
  chartAxisTick,
  chartTooltipStyle,
  faNumber,
  formatTooltipValue,
  seriesToRows,
  xAxisAngleProps,
} from "./chart-shared";
import { ChartShell } from "./chart-shell";
import {
  CHART_COLORS,
  CHART_MARGIN,
  DOMAIN_CHART,
  seriesColor,
} from "./chart-theme";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

type Props = {
  series: ChartReadySeries;
};

function buildSummary(series: ChartReadySeries): string {
  if (series.labels.length === 0 || series.datasets.length === 0) {
    return "داده‌ای برای روند تیکت در بازه انتخاب‌شده وجود ندارد.";
  }

  const firstLabel = series.labels[0];
  const lastLabel = series.labels[series.labels.length - 1];
  const monthCount = faNumber.format(series.labels.length);
  const parts = series.datasets.map((dataset) => {
    const first = dataset.data[0] ?? 0;
    const last = dataset.data[dataset.data.length - 1] ?? 0;
    return `${dataset.label}: از ${faNumber.format(first)} به ${faNumber.format(last)}`;
  });

  return `${monthCount} ماه اخیر (${firstLabel} تا ${lastLabel}). ${parts.join("؛ ")}.`;
}

/** Grouped bars — created / breached / at-risk with SLA-semantic colors. */
export function TicketTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);
  const meta = DOMAIN_CHART.tickets;

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell
        title="روند تیکت و SLA"
        summary={summary}
        accent={meta.accent}
        kindLabel={meta.kindLabel}
      >
        <ChartEmpty>داده‌ای برای نمایش وجود ندارد.</ChartEmpty>
      </ChartShell>
    );
  }

  const data = seriesToRows(series);

  return (
    <ChartShell
      title="روند تیکت و SLA"
      summary={summary}
      accent={meta.accent}
      kindLabel={meta.kindLabel}
    >
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={CHART_MARGIN}
            barGap={2}
            barCategoryGap="18%"
          >
            <CartesianGrid
              stroke={CHART_COLORS.grid}
              strokeDasharray="2 4"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={chartAxisTick}
              axisLine={chartAxisLine}
              tickLine={chartAxisLine}
              {...xAxisAngleProps(series.labels.length)}
            />
            <YAxis
              allowDecimals={false}
              tick={chartAxisTick}
              axisLine={chartAxisLine}
              tickLine={chartAxisLine}
              width={36}
            />
            <Tooltip
              cursor={{
                fill: "color-mix(in srgb, var(--ink) 6%, transparent)",
              }}
              {...chartTooltipStyle}
              formatter={formatTooltipValue}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: CHART_COLORS.ink }} />
            {series.datasets.map((dataset, index) => (
              <Bar
                key={dataset.id}
                dataKey={dataset.id}
                name={dataset.label}
                fill={seriesColor("tickets", dataset.id, index)}
                maxBarSize={28}
                isAnimationActive={!reduceMotion}
                radius={[2, 2, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
