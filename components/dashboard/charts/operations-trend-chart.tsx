"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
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
    return "داده‌ای برای روند عملیات در بازه انتخاب‌شده وجود ندارد.";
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

/** Combo chart — visit bars + mission line. */
export function OperationsTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);
  const meta = DOMAIN_CHART.operations;

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell
        title="روند عملیات"
        summary={summary}
        accent={meta.accent}
        kindLabel={meta.kindLabel}
      >
        <ChartEmpty>داده‌ای برای نمایش وجود ندارد.</ChartEmpty>
      </ChartShell>
    );
  }

  const data = seriesToRows(series);
  const hasMissions = series.datasets.some((d) => d.id === "missions");
  const hasVisits = series.datasets.some((d) => d.id === "site-visits");
  const visitsLabel =
    series.datasets.find((d) => d.id === "site-visits")?.label ?? "بازدیدها";
  const missionsLabel =
    series.datasets.find((d) => d.id === "missions")?.label ?? "مأموریت‌ها";

  return (
    <ChartShell
      title="روند عملیات"
      summary={summary}
      accent={meta.accent}
      kindLabel={meta.kindLabel}
    >
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={CHART_MARGIN}>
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
            {hasVisits ? (
              <Bar
                dataKey="site-visits"
                name={visitsLabel}
                fill={seriesColor("operations", "site-visits")}
                maxBarSize={36}
                radius={[2, 2, 0, 0]}
                isAnimationActive={!reduceMotion}
              />
            ) : null}
            {hasMissions ? (
              <Line
                type="monotone"
                dataKey="missions"
                name={missionsLabel}
                stroke={seriesColor("operations", "missions")}
                strokeWidth={2.5}
                dot={{
                  r: 3.5,
                  fill: CHART_COLORS.paper,
                  stroke: seriesColor("operations", "missions"),
                  strokeWidth: 2,
                }}
                activeDot={{ r: 5 }}
                isAnimationActive={!reduceMotion}
              />
            ) : null}
            {!hasMissions && !hasVisits
              ? series.datasets.map((dataset, index) => (
                  <Bar
                    key={dataset.id}
                    dataKey={dataset.id}
                    name={dataset.label}
                    fill={seriesColor("operations", dataset.id, index)}
                    maxBarSize={36}
                    isAnimationActive={!reduceMotion}
                  />
                ))
              : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
