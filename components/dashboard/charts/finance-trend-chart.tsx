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
  formatFaTick,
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

/** Area chart — income (line) vs expense (signal). */
export function FinanceTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);
  const meta = DOMAIN_CHART.finance;

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell
        title="روند مالی (درآمد / هزینه)"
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
      title="روند مالی (درآمد / هزینه)"
      summary={summary}
      accent={meta.accent}
      kindLabel={meta.kindLabel}
    >
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={CHART_MARGIN}>
            <defs>
              <linearGradient id="finance-income" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.line} stopOpacity={0.45} />
                <stop offset="100%" stopColor={CHART_COLORS.line} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="finance-expense" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={CHART_COLORS.signal}
                  stopOpacity={0.4}
                />
                <stop
                  offset="100%"
                  stopColor={CHART_COLORS.signal}
                  stopOpacity={0.02}
                />
              </linearGradient>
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
              {...xAxisAngleProps(series.labels.length)}
            />
            <YAxis
              allowDecimals={false}
              tick={{ ...chartAxisTick, fontSize: 10 }}
              axisLine={chartAxisLine}
              tickLine={chartAxisLine}
              width={52}
              tickFormatter={formatFaTick}
            />
            <Tooltip
              cursor={{ stroke: CHART_COLORS.blueprint, strokeWidth: 1 }}
              {...chartTooltipStyle}
              formatter={formatTooltipValue}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: CHART_COLORS.ink }} />
            {series.datasets.map((dataset) => {
              const stroke = seriesColor("finance", dataset.id);
              const fill =
                dataset.id === "income"
                  ? "url(#finance-income)"
                  : dataset.id === "expense"
                    ? "url(#finance-expense)"
                    : stroke;
              return (
                <Area
                  key={dataset.id}
                  type="monotone"
                  dataKey={dataset.id}
                  name={dataset.label}
                  stroke={stroke}
                  fill={fill}
                  strokeWidth={2.25}
                  isAnimationActive={!reduceMotion}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
