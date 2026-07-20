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

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { ChartShell } from "./chart-shell";
import { CHART_COLORS, CHART_MARGIN } from "./chart-theme";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

type Props = {
  series: ChartReadySeries;
};

const faNumber = new Intl.NumberFormat("fa-IR");

function buildSummary(series: ChartReadySeries): string {
  const primary = series.datasets[0];
  if (!primary || series.labels.length === 0 || primary.data.length === 0) {
    return "داده‌ای برای روند تیکت در بازه انتخاب‌شده وجود ندارد.";
  }

  const firstLabel = series.labels[0];
  const lastLabel = series.labels[series.labels.length - 1];
  const firstValue = primary.data[0] ?? 0;
  const lastValue = primary.data[primary.data.length - 1] ?? 0;
  const monthCount = faNumber.format(series.labels.length);

  return `${monthCount} ماه اخیر (${firstLabel} تا ${lastLabel}): از ${faNumber.format(firstValue)} به ${faNumber.format(lastValue)} تیکت ایجادشده.`;
}

export function TicketTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const primary = series.datasets[0];
  const summary = buildSummary(series);

  if (!primary || series.labels.length === 0) {
    return (
      <ChartShell title="روند ایجاد تیکت" summary={summary}>
        <p className="px-2 py-6 text-center text-sm text-ink-soft" role="status">
          داده‌ای برای نمایش وجود ندارد.
        </p>
      </ChartShell>
    );
  }

  const data = series.labels.map((label, index) => ({
    label,
    [primary.id]: primary.data[index] ?? 0,
  }));

  return (
    <ChartShell title="روند ایجاد تیکت" summary={summary}>
      {/* LTR plot geometry; Jalali labels stay verbatim from the DTO */}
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
              angle={series.labels.length > 4 ? -25 : 0}
              textAnchor={series.labels.length > 4 ? "end" : "middle"}
              height={series.labels.length > 4 ? 48 : 28}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 11 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "color-mix(in srgb, var(--ink) 6%, transparent)" }}
              contentStyle={{
                background: CHART_COLORS.paper,
                border: "1px solid color-mix(in srgb, var(--ink) 20%, transparent)",
                borderRadius: 0,
                color: CHART_COLORS.ink,
                fontSize: 12,
              }}
              labelStyle={{ color: CHART_COLORS.ink }}
              formatter={(value) => [
                typeof value === "number" ? faNumber.format(value) : String(value ?? ""),
                primary.label,
              ]}
            />
            <Bar
              dataKey={primary.id}
              name={primary.label}
              fill={CHART_COLORS.line}
              maxBarSize={40}
              isAnimationActive={!reduceMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
