/**
 * Client-safe analytics DTOs (no Prisma / Node imports).
 * Keep in sync with `lib/services/analytics/overview.ts`.
 */

export type AnalyticsTrendPoint = {
  label: string;
  pageViews: number;
  signups: number;
  tickets: number;
};

export type AnalyticsBreakdownRow = {
  key: string;
  label: string;
  count: number;
};

export type AnalyticsPreset = "today" | "7d" | "30d" | "custom";

export type ErpAnalyticsOverviewDto = {
  range: {
    preset: AnalyticsPreset;
    from: string;
    to: string;
    granularity: "hour" | "day";
  };
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    signups: number;
    ticketsCreated: number;
  };
  trend: AnalyticsTrendPoint[];
  topPages: AnalyticsBreakdownRow[];
  trafficSources: AnalyticsBreakdownRow[];
  devices: AnalyticsBreakdownRow[];
  browsers: AnalyticsBreakdownRow[];
};
