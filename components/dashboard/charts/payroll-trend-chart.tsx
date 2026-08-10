"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
  const gross = series.datasets.find((d) => d.id === "gross");
  const net = series.datasets.find((d) => d.id === "net");
  if (
    !gross ||
    !net ||
    series.labels.length === 0 ||
    gross.data.length === 0
  ) {
    return "داده‌ای برای روند حقوق در بازه انتخاب‌شده وجود ندارد.";
  }

  const firstLabel = series.labels[0];
  const lastLabel = series.labels[series.labels.length - 1];
  const lastGross = gross.data[gross.data.length - 1] ?? 0;
  const lastNet = net.data[net.data.length - 1] ?? 0;
  const runCount = faNumber.format(series.labels.length);

  return `${runCount} دوره اخیر (${firstLabel} تا ${lastLabel}): آخرین ناخالص ${faNumber.format(lastGross)}، آخرین خالص ${faNumber.format(lastNet)}.`;
}

/** Line chart — gross (blueprint, dashed) vs net (line, solid). */
export function PayrollTrendChart({ series }: Props) {
  const reduceMotion = usePrefersReducedMotion();
  const summary = buildSummary(series);
  const meta = DOMAIN_CHART.payroll;

  if (series.labels.length === 0 || series.datasets.length === 0) {
    return (
      <ChartShell
        title="روند حقوق (ناخالص / خالص)"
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
      title="روند حقوق (ناخالص / خالص)"
      summary={summary}
      accent={meta.accent}
      kindLabel={meta.kindLabel}
    >
      <div dir="ltr" className="h-64 w-full" data-latin-nums="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={CHART_MARGIN}>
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
            {series.datasets.map((dataset, index) => {
              const stroke = seriesColor("payroll", dataset.id, index);
              return (
                <Line
                  key={dataset.id}
                  type="monotone"
                  dataKey={dataset.id}
                  name={dataset.label}
                  stroke={stroke}
                  strokeWidth={dataset.id === "net" ? 2.75 : 2}
                  strokeDasharray={dataset.id === "gross" ? "5 3" : undefined}
                  dot={{
                    r: 3.5,
                    fill: CHART_COLORS.paper,
                    stroke,
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={!reduceMotion}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
