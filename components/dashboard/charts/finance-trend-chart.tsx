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
  const income = series.datasets.find((d) => d.id === "income");
  const expense = series.datasets.find((d) => d.id === "expense");
  if (
    !income ||
    !expense ||
    series.labels.length === 0 ||
    income.data.length === 0
  ) {
    return "داده‌ای برای روند مالی در بازه انتخاب‌شده وجود ندارد.";
  }

  const firstLabel = series.labels[0];
  const lastLabel = series.labels[series.labels.length - 1];
  const lastIncome = income.data[income.data.length - 1] ?? 0;
  const lastExpense = expense.data[expense.data.length - 1] ?? 0;
  const monthCount = faNumber.format(series.labels.length);

  return `${monthCount} ماه اخیر (${firstLabel} تا ${lastLabel}): آخرین درآمد ${faNumber.format(lastIncome)}، آخرین هزینه ${faNumber.format(lastExpense)}.`;
}

export function FinanceTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell title="روند مالی (درآمد / هزینه)" summary={summary}>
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
    <ChartShell title="روند مالی (درآمد / هزینه)" summary={summary}>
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
              tick={{ fill: CHART_COLORS.inkSoft, fontSize: 10 }}
              axisLine={{ stroke: CHART_COLORS.ink }}
              tickLine={{ stroke: CHART_COLORS.ink }}
              width={52}
              tickFormatter={(value: number) => faNumber.format(value)}
            />
            <Tooltip
              cursor={{ fill: "color-mix(in srgb, var(--ink) 6%, transparent)" }}
              contentStyle={{
                background: CHART_COLORS.paper,
                border:
                  "1px solid color-mix(in srgb, var(--ink) 20%, transparent)",
                borderRadius: 0,
                color: CHART_COLORS.ink,
                fontSize: 12,
              }}
              labelStyle={{ color: CHART_COLORS.ink }}
              formatter={(value, name) => [
                typeof value === "number"
                  ? faNumber.format(value)
                  : String(value ?? ""),
                String(name ?? ""),
              ]}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: CHART_COLORS.ink }}
            />
            {series.datasets.map((dataset, index) => (
              <Bar
                key={dataset.id}
                dataKey={dataset.id}
                name={dataset.label}
                fill={
                  CHART_SERIES_FILLS[index % CHART_SERIES_FILLS.length]
                }
                maxBarSize={32}
                isAnimationActive={!reduceMotion}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
