/**
 * Blueprint token colors for recharts SVG props.
 * Values match `app/globals.css` custom properties — no default recharts palette.
 */
export const CHART_COLORS = {
  ink: "var(--ink)",
  inkSoft: "var(--ink-soft)",
  blueprint: "var(--blueprint)",
  line: "var(--line)",
  paper: "var(--paper)",
  signal: "var(--signal)",
  /** Hairline grid — technical drawing feel */
  grid: "color-mix(in srgb, var(--ink) 18%, transparent)",
  /** Warm SLA “at risk” — signal×line mix, still on-token */
  amber: "color-mix(in srgb, var(--signal) 55%, var(--line))",
} as const;

export const CHART_MARGIN = { top: 12, right: 12, left: 4, bottom: 4 } as const;

export type ChartDomainAccent = "line" | "signal" | "blueprint";

export type ChartKindLabel = "AREA" | "LINE" | "BAR" | "COMBO";

/**
 * Per-domain series colors + chrome accent so adjacent widgets never share
 * the same visual identity.
 */
export const DOMAIN_CHART = {
  finance: {
    accent: "line" as ChartDomainAccent,
    kindLabel: "AREA" as ChartKindLabel,
    series: {
      income: CHART_COLORS.line,
      expense: CHART_COLORS.signal,
    },
  },
  payroll: {
    accent: "blueprint" as ChartDomainAccent,
    kindLabel: "LINE" as ChartKindLabel,
    series: {
      gross: CHART_COLORS.blueprint,
      net: CHART_COLORS.line,
    },
  },
  tickets: {
    accent: "signal" as ChartDomainAccent,
    kindLabel: "BAR" as ChartKindLabel,
    series: {
      created: CHART_COLORS.blueprint,
      breached: CHART_COLORS.signal,
      at_risk: CHART_COLORS.amber,
    },
  },
  operations: {
    accent: "blueprint" as ChartDomainAccent,
    kindLabel: "COMBO" as ChartKindLabel,
    series: {
      missions: CHART_COLORS.blueprint,
      "site-visits": CHART_COLORS.line,
    },
  },
  today_activity: {
    accent: "line" as ChartDomainAccent,
    kindLabel: "AREA" as ChartKindLabel,
    series: {
      pageViews: CHART_COLORS.line,
      signups: CHART_COLORS.blueprint,
      ticketsCreated: CHART_COLORS.signal,
    },
  },
} as const;

/** @deprecated Prefer DOMAIN_CHART.*.series — kept for any stray imports. */
export const CHART_SERIES_FILLS = [
  CHART_COLORS.line,
  CHART_COLORS.blueprint,
  CHART_COLORS.signal,
] as const;

export function seriesColor(
  domain: keyof typeof DOMAIN_CHART,
  datasetId: string,
  fallbackIndex = 0,
): string {
  const map = DOMAIN_CHART[domain].series as Record<string, string>;
  return (
    map[datasetId] ??
    CHART_SERIES_FILLS[fallbackIndex % CHART_SERIES_FILLS.length]
  );
}
