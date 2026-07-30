import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AnalyticsKpiStrip } from "@/components/analytics/analytics-kpi-strip";
import {
  labelBrowser,
  labelDevice,
  labelTrafficSource,
  withFaLabels,
} from "@/components/analytics/analytics-labels";
import { AnalyticsRangeFilters } from "@/components/analytics/analytics-range-filters";
import { AnalyticsTopPagesTable } from "@/components/analytics/analytics-top-pages-table";
import { LazyAnalyticsBreakdownChart } from "@/components/analytics/lazy-analytics-breakdown-chart";
import { LazyAnalyticsTrendChart } from "@/components/analytics/lazy-analytics-trend-chart";
import { Alert } from "@/components/ui/alert";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { AnalyticsServiceError } from "@/lib/services/analytics/errors";
import { getErpAnalyticsOverview } from "@/lib/services/analytics/overview";
import { hasAnalyticsReadAccess } from "@/lib/services/analytics/permissions";
import type { AnalyticsPreset } from "@/lib/services/analytics/types";
import { formatPersianDate } from "@/lib/utils/persian-date";

export const metadata: Metadata = { title: "تحلیل‌ها" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function toDayInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function resolveFilterPreset(
  param: string | undefined,
  loaded: AnalyticsPreset | undefined,
): AnalyticsPreset {
  if (loaded) return loaded;
  if (param === "today" || param === "7d" || param === "30d" || param === "custom") {
    return param;
  }
  return "30d";
}

export default async function AdminAnalyticsPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  // Same convention as /admin/audit: redirect to dashboard when ACL denies.
  if (!(await hasAnalyticsReadAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const query = {
    preset: params.preset,
    from: params.from,
    to: params.to,
  };

  let overview: Awaited<ReturnType<typeof getErpAnalyticsOverview>> | null =
    null;
  let loadError: string | null = null;

  try {
    overview = await getErpAnalyticsOverview(actor, query);
  } catch (error) {
    if (error instanceof AnalyticsServiceError) {
      loadError =
        error.code === "FORBIDDEN"
          ? "دسترسی مجاز نیست."
          : "بازه یا فیلتر نامعتبر است. حداکثر ۳۶ ماه مجاز است.";
    } else {
      throw error;
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ANALYTICS"
        title="تحلیل‌ها"
        dwgNo="AN-01"
        description={
          overview
            ? `بازه ${formatPersianDate(overview.range.from)} تا ${formatPersianDate(overview.range.to)} · دانه ${
                overview.range.granularity === "hour" ? "ساعتی" : "روزانه"
              }`
            : "بازدید وب‌سایت، ثبت‌نام و تیکت در بازه انتخاب‌شده."
        }
      />

      <Alert tone="info" title="درباره آمار یکتا، منبع و دستگاه">
        بازدید صفحه کل از همه رویدادهای page_view شمرده می‌شود (با یا بدون
        رضایت). بازدیدکننده یکتا، منبع ترافیک و دستگاه/مرورگر برای ردیف‌هایی که
        قبل از فعال‌سازی این قابلیت ثبت شده‌اند یا برای بازدیدکنندگانی که با
        کوکی‌ها موافقت نکرده‌اند ناقص یا «نامشخص» است. این آمار فقط شامل
        بازدیدکنندگانی است که با کوکی‌ها موافقت کرده‌اند — عدد یکتا معمولاً کمتر
        از کل بازدید است و این رفتار صحیح است.
      </Alert>

      <AnalyticsRangeFilters
        preset={resolveFilterPreset(params.preset, overview?.range.preset)}
        from={
          params.from ??
          (overview?.range.preset === "custom"
            ? toDayInput(overview.range.from)
            : undefined)
        }
        to={
          params.to ??
          (overview?.range.preset === "custom"
            ? toDayInput(overview.range.to)
            : undefined)
        }
      />

      {loadError ? <Alert tone="error">{loadError}</Alert> : null}

      {overview ? (
        <>
          <AnalyticsKpiStrip
            pageViews={overview.totals.pageViews}
            uniqueVisitors={overview.totals.uniqueVisitors}
            signups={overview.totals.signups}
            ticketsCreated={overview.totals.ticketsCreated}
          />

          <LazyAnalyticsTrendChart
            points={overview.trend}
            granularity={overview.range.granularity}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <AnalyticsTopPagesTable rows={overview.topPages} />
            <LazyAnalyticsBreakdownChart
              title="منبع ترافیک"
              rows={withFaLabels(overview.trafficSources, labelTrafficSource)}
              emptyLabel="منبعی در این بازه ثبت نشده (یا هنوز فیلد trafficSource خالی است)."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <LazyAnalyticsBreakdownChart
              title="نوع دستگاه"
              rows={withFaLabels(overview.devices, labelDevice)}
              emptyLabel="داده دستگاه در این بازه موجود نیست (User-Agent خالی یا قبل از غنی‌سازی)."
            />
            <LazyAnalyticsBreakdownChart
              title="مرورگر"
              rows={withFaLabels(overview.browsers, labelBrowser)}
              emptyLabel="داده مرورگر در این بازه موجود نیست."
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
