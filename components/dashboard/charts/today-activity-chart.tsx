"use client";

import {
  Area,
  AreaChart,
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
  seriesToRows,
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
    return "داده‌ای برای فعالیت امروز وجود ندارد.";
  }

  const parts = series.datasets.map((dataset) => {
    const total = dataset.data.reduce((sum, value) => sum + value, 0);
    return `${dataset.label} ${faNumber.format(total)}`;
  });

  return `روند ساعتی امروز تا ${series.labels[series.labels.length - 1]}: ${parts.join("، ")}.`;
}

/** Hourly areas — pageViews / signups / tickets with domain colors + gradients. */
export function TodayActivityChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);
  const meta = DOMAIN_CHART.today_activity;

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell
        title="روند ساعتی امروز"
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
      title="روند ساعتی امروز"
      summary={summary}
      accent={meta.accent}
      kindLabel={meta.kindLabel}
    >
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={CHART_MARGIN}>
            <defs>
              {series.datasets.map((dataset, index) => {
                const color = seriesColor("today_activity", dataset.id, index);
                const id = `today-${dataset.id}`;
                return (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.42} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.03} />
                  </linearGradient>
                );
              })}
            </defs>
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
              interval="preserveStartEnd"
              minTickGap={28}
            />
            <YAxis
              allowDecimals={false}
              tick={chartAxisTick}
              axisLine={chartAxisLine}
              tickLine={chartAxisLine}
              width={36}
            />
            <Tooltip
              cursor={{ stroke: CHART_COLORS.blueprint, strokeWidth: 1 }}
              {...chartTooltipStyle}
              formatter={(value, name) => {
                const dataset = series.datasets.find((d) => d.id === name);
                return [
                  typeof value === "number"
                    ? faNumber.format(value)
                    : String(value ?? ""),
                  dataset?.label ?? String(name),
                ];
              }}
            />
            {series.datasets.length > 1 ? (
              <Legend
                wrapperStyle={{ fontSize: 12, color: CHART_COLORS.inkSoft }}
                formatter={(value) => {
                  const dataset = series.datasets.find((d) => d.id === value);
                  return dataset?.label ?? value;
                }}
              />
            ) : null}
            {series.datasets.map((dataset, index) => {
              const stroke = seriesColor("today_activity", dataset.id, index);
              return (
                <Area
                  key={dataset.id}
                  type="monotone"
                  dataKey={dataset.id}
                  name={dataset.id}
                  stroke={stroke}
                  fill={`url(#today-${dataset.id})`}
                  strokeWidth={2}
                  isAnimationActive={!reduceMotion}
                  dot={false}
                  activeDot={{ r: 3 }}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
