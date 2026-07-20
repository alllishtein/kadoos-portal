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
} as const;

export const CHART_MARGIN = { top: 8, right: 8, left: 4, bottom: 4 } as const;

/** Dual/multi-series fills — blueprint tokens only, no recharts defaults. */
export const CHART_SERIES_FILLS = [
  CHART_COLORS.line,
  CHART_COLORS.blueprint,
  CHART_COLORS.signal,
] as const;
