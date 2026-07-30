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

import { ChartShell } from "@/components/dashboard/charts/chart-shell";
import {
  CHART_COLORS,
  CHART_MARGIN,
  CHART_SERIES_FILLS,
} from "@/components/dashboard/charts/chart-theme";
import { usePrefersReducedMotion } from "@/components/dashboard/charts/use-prefers-reduced-motion";
import type { AnalyticsTrendPoint } from "@/lib/services/analytics/types";

type Props = {
  points: AnalyticsTrendPoint[];
  granularity: "hour" | "day";
};

const faNumber = new Intl.NumberFormat("fa-IR");

const SERIES = [
  { id: "pageViews", label: "بازدید صفحه" },
  { id: "signups", label: "ثبت‌نام" },
  { id: "tickets", label: "تیکت" },
] as const;

export function AnalyticsTrendChart({ points, granularity }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const title =
    granularity === "hour" ? "روند ساعتی امروز" : "روند روزانه بازه انتخاب‌شده";

  const summary =
    points.length === 0
      ? "داده‌ای برای روند در این بازه وجود ندارد."
      : `${faNumber.format(points.length)} نقطه؛ بازدید، ثبت‌نام و تیکت.`;

  if (points.length === 0) {
    return (
      <ChartShell title={title} summary={summary}>
        <p className="px-2 py-6 text-center text-sm text-ink-soft" role="status">
          داده‌ای برای نمایش وجود ندارد.
        </p>
      </ChartShell>
    );
  }

  return (
    <ChartShell title={title} summary={summary}>
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={CHART_MARGIN}>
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
              minTickGap={24}
              angle={points.length > 10 ? -25 : 0}
              textAnchor={points.length > 10 ? "end" : "middle"}
              height={points.length > 10 ? 48 : 28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 11 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              width={40}
              tickFormatter={(value: number) => faNumber.format(value)}
            />
            <Tooltip
              cursor={{ stroke: CHART_COLORS.blueprint, strokeWidth: 1 }}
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
                const series = SERIES.find((s) => s.id === name);
                return [
                  typeof value === "number"
                    ? faNumber.format(value)
                    : String(value ?? ""),
                  series?.label ?? String(name),
                ];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: CHART_COLORS.inkSoft }}
              formatter={(value) => {
                const series = SERIES.find((s) => s.id === value);
                return series?.label ?? value;
              }}
            />
            {SERIES.map((series, index) => {
              const fill =
                CHART_SERIES_FILLS[index % CHART_SERIES_FILLS.length];
              return (
                <Area
                  key={series.id}
                  type="monotone"
                  dataKey={series.id}
                  name={series.id}
                  stroke={fill}
                  fill={fill}
                  fillOpacity={0.16}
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
