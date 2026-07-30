"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartShell } from "@/components/dashboard/charts/chart-shell";
import {
  CHART_COLORS,
  CHART_MARGIN,
  CHART_SERIES_FILLS,
} from "@/components/dashboard/charts/chart-theme";
import { usePrefersReducedMotion } from "@/components/dashboard/charts/use-prefers-reduced-motion";
import type { AnalyticsBreakdownRow } from "@/lib/services/analytics/types";

type Props = {
  title: string;
  rows: AnalyticsBreakdownRow[];
  emptyLabel?: string;
  valueKey?: string;
};

const faNumber = new Intl.NumberFormat("fa-IR");

export function AnalyticsBreakdownChart({
  title,
  rows,
  emptyLabel = "داده‌ای برای نمایش وجود ندارد.",
  valueKey = "count",
}: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary =
    rows.length === 0
      ? emptyLabel
      : `${faNumber.format(rows.length)} دسته؛ مجموع ${faNumber.format(
          rows.reduce((sum, row) => sum + row.count, 0),
        )}.`;

  if (rows.length === 0) {
    return (
      <ChartShell title={title} summary={summary}>
        <p className="px-2 py-6 text-center text-sm text-ink-soft" role="status">
          {emptyLabel}
        </p>
      </ChartShell>
    );
  }

  const data = rows.map((row) => ({
    label: row.label,
    [valueKey]: row.count,
  }));

  return (
    <ChartShell title={title} summary={summary}>
      <div dir="ltr" className="h-56 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={CHART_MARGIN}>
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
              interval={0}
              angle={rows.length > 4 ? -20 : 0}
              textAnchor={rows.length > 4 ? "end" : "middle"}
              height={rows.length > 4 ? 52 : 28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 11 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              width={36}
              tickFormatter={(value: number) => faNumber.format(value)}
            />
            <Tooltip
              cursor={{
                fill: "color-mix(in srgb, var(--ink) 6%, transparent)",
              }}
              contentStyle={{
                background: CHART_COLORS.paper,
                border:
                  "1px solid color-mix(in srgb, var(--ink) 20%, transparent)",
                borderRadius: 0,
                color: CHART_COLORS.ink,
                fontSize: 12,
              }}
              formatter={(value) => [
                typeof value === "number"
                  ? faNumber.format(value)
                  : String(value ?? ""),
                "تعداد",
              ]}
            />
            <Bar
              dataKey={valueKey}
              fill={CHART_SERIES_FILLS[0]}
              maxBarSize={40}
              isAnimationActive={!reduceMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
