"use client";

import type { ReactNode } from "react";

import type { ChartReadySeries } from "@/lib/services/dashboard/charts";

import { CHART_COLORS } from "./chart-theme";

export const faNumber = new Intl.NumberFormat("fa-IR");

export function seriesToRows(series: ChartReadySeries) {
  return series.labels.map((label, index) => {
    const row: Record<string, string | number> = { label };
    for (const dataset of series.datasets) {
      row[dataset.id] = dataset.data[index] ?? 0;
    }
    return row;
  });
}

/** Shared tooltip chrome — apply via Tooltip props (not a wrapper element). */
export const chartTooltipStyle = {
  contentStyle: {
    background: CHART_COLORS.paper,
    border: "1px solid color-mix(in srgb, var(--ink) 20%, transparent)",
    borderRadius: 0,
    color: CHART_COLORS.ink,
    fontSize: 12,
  },
  labelStyle: { color: CHART_COLORS.ink },
} as const;

export const chartAxisTick = {
  fill: CHART_COLORS.inkSoft,
  fontSize: 11,
} as const;

export const chartAxisLine = { stroke: CHART_COLORS.ink } as const;

export function formatFaTick(value: number) {
  return faNumber.format(value);
}

export function formatTooltipValue(
  value: unknown,
  name: unknown,
): [string, string] {
  return [
    typeof value === "number" ? faNumber.format(value) : String(value ?? ""),
    String(name ?? ""),
  ];
}

export function ChartEmpty({ children }: { children: ReactNode }) {
  return (
    <p className="px-2 py-8 text-center text-sm text-ink-soft" role="status">
      {children}
    </p>
  );
}

export function xAxisAngleProps(labelCount: number) {
  const angled = labelCount > 4;
  return {
    interval: 0 as const,
    angle: angled ? -25 : 0,
    textAnchor: (angled ? "end" : "middle") as "end" | "middle",
    height: angled ? 48 : 28,
  };
}
