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

import { ChartShell } from "./chart-shell";
import {
  CHART_COLORS,
  CHART_MARGIN,
  CHART_SERIES_FILLS,
} from "./chart-theme";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

type Props = {
  series: ChartReadySeries;
};

const faNumber = new Intl.NumberFormat("fa-IR");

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

export function TodayActivityChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell title="روند ساعتی امروز" summary={summary}>
        <p className="px-2 py-6 text-center text-sm text-ink-soft" role="status">
          داده‌ای برای نمایش وجود ندارد.
        </p>
      </ChartShell>
    );
  }

  const data = series.labels.map((label, index) => {
    const row: Record<string, string | number> = { label };
    for (const dataset of series.datasets) {
      row[dataset.id] = dataset.data[index] ?? 0;
    }
    return row;
  });

  return (
    <ChartShell title="روند ساعتی امروز" summary={summary}>
      <div dir="ltr" className="h-56 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={CHART_MARGIN}>
            <CartesianGrid
              stroke={CHART_COLORS.grid}
              strokeDasharray="2 4"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 11 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              interval="preserveStartEnd"
              minTickGap={28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 11 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              width={36}
            />
            <Tooltip
              cursor={{
                stroke: CHART_COLORS.blueprint,
                strokeWidth: 1,
              }}
              contentStyle={{
                background: CHART_COLORS.paper,
                border:
                  "1px solid color-mix(in srgb, var(--ink) 20%, transparent)",
                borderRadius: 0,
                color: CHART_COLORS.ink,
                fontSize: 12,
              }}
              labelStyle={{ color: CHART_COLORS.ink }}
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
              const fill =
                CHART_SERIES_FILLS[index % CHART_SERIES_FILLS.length];
              return (
                <Area
                  key={dataset.id}
                  type="monotone"
                  dataKey={dataset.id}
                  name={dataset.id}
                  stroke={fill}
                  fill={fill}
                  fillOpacity={0.18}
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
