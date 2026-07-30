import type { AnalyticsBreakdownRow } from "@/lib/services/analytics/types";

const DEVICE_LABELS_FA: Record<string, string> = {
  mobile: "موبایل",
  tablet: "تبلت",
  desktop: "دسکتاپ",
  bot: "ربات",
  unknown: "نامشخص",
};

const BROWSER_LABELS_FA: Record<string, string> = {
  chrome: "کروم",
  safari: "سافاری",
  firefox: "فایرفاکس",
  edge: "اج",
  opera: "اپرا",
  ie: "اینترنت اکسپلورر",
  other: "سایر",
  bot: "ربات",
  unknown: "نامشخص",
};

export function labelTrafficSource(key: string): string {
  if (key === "direct") return "مستقیم";
  if (key === "unknown") return "نامشخص";
  if (key.startsWith("utm:")) return `UTM: ${key.slice(4)}`;
  if (key.startsWith("referral:")) return `ارجاع: ${key.slice(9)}`;
  return key;
}

export function labelDevice(key: string): string {
  return DEVICE_LABELS_FA[key] ?? key;
}

export function labelBrowser(key: string): string {
  return BROWSER_LABELS_FA[key] ?? key;
}

export function withFaLabels(
  rows: AnalyticsBreakdownRow[],
  labeler: (key: string) => string,
): AnalyticsBreakdownRow[] {
  return rows.map((row) => ({
    ...row,
    label: labeler(row.key),
  }));
}
