import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getWebsiteAnalyticsDashboard } from "@/lib/services/website/analytics";
import { canAccessWebsiteCmsAsync as canAccessWebsiteCms } from "@/lib/services/website/permissions";

export const metadata: Metadata = { title: "تحلیل وب‌سایت — CMS" };

export default async function WebsiteAnalyticsAdminPage() {
  const user = await requireAuth();
  if (!(await canAccessWebsiteCms({ id: user.id, role: user.role, appRoleId: user.appRoleId }))) redirect("/dashboard");

  const data = await getWebsiteAnalyticsDashboard(
    { id: user.id, role: user.role, appRoleId: user.appRoleId },
    30,
  );

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="ANALYTICS"
        title="تحلیل وب‌سایت"
        dwgNo="W-11"
        description="ترافیک، CTA، سرنخ، جستجو، دانلود و رشد خبرنامه — فقط از سرویس analytics وب‌سایت."
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["بازدید صفحه", data.totals.pageViews],
          ["کلیک CTA", data.totals.ctaClicks],
          ["ارسال فرم", data.totals.formSubmits],
          ["سرنخ‌ها", data.totals.leadsTotal],
          ["جستجو", data.totals.searches],
          ["دانلود", data.totals.downloads],
          ["خبرنامه (رویداد)", data.totals.newsletterSubs],
          ["رشد مشترکان", data.totals.subscribersGrowth],
          ["مشترکان فعال", data.totals.subscribersActive],
          ["ارسال‌های فرم (DB)", data.totals.submissionsTotal],
        ].map(([label, value]) => (
          <article key={String(label)} className="border border-ink/15 p-4">
            <p className="website-caption text-ink-soft">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink" data-latin-nums="true">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["امتیاز تعامل", data.widgets.engagementScore],
          ["نرخ پرش تقریبی", `${data.widgets.bounceProxy}%`],
          [
            "جستجو / بازدید",
            `${(data.widgets.searchToViewRate * 100).toFixed(1)}%`,
          ],
          [
            "دانلود / بازدید",
            `${(data.widgets.downloadRate * 100).toFixed(1)}%`,
          ],
          [
            "رشد خبرنامه",
            `${(data.widgets.newsletterGrowthRate * 100).toFixed(1)}%`,
          ],
        ].map(([label, value]) => (
          <article key={String(label)} className="border border-blueprint/30 bg-blueprint/5 p-4">
            <p className="website-caption text-ink-soft">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink" data-latin-nums="true">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="border border-ink/15 p-4">
        <h2 className="text-sm font-semibold text-ink">قیف تبدیل / سرنخ (۳۰ روز)</h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-ink-soft">نرخ CTA</dt>
            <dd data-latin-nums="true">
              {(data.conversionFunnel.ctaRate * 100).toFixed(1)}%
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">نرخ فرم از CTA</dt>
            <dd data-latin-nums="true">
              {(data.conversionFunnel.formRate * 100).toFixed(1)}%
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">نرخ سرنخ از فرم</dt>
            <dd data-latin-nums="true">
              {(data.conversionFunnel.leadRate * 100).toFixed(1)}%
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">از</dt>
            <dd className="font-mono text-xs" data-latin-nums="true">
              {data.since.slice(0, 10)}
            </dd>
          </div>
        </dl>
        <ul className="mt-4 flex flex-wrap gap-2 text-xs">
          {Object.entries(data.leadFunnel).map(([status, count]) => (
            <li
              key={status}
              className="border border-ink/15 px-2 py-1 font-mono"
              data-latin-nums="true"
            >
              {status}: {count}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="border border-ink/15 p-4">
          <h2 className="text-sm font-semibold text-ink">پربازدیدترین مسیرها</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.topPaths.map((row) => (
              <li key={row.path} className="flex justify-between gap-3">
                <span className="font-mono text-xs" dir="ltr">
                  {row.path}
                </span>
                <span data-latin-nums="true">{row.views}</span>
              </li>
            ))}
            {data.topPaths.length === 0 ? (
              <li className="text-ink-soft">هنوز داده‌ای نیست.</li>
            ) : null}
          </ul>
        </div>
        <div className="border border-ink/15 p-4">
          <h2 className="text-sm font-semibold text-ink">عملکرد CTA</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.topCtas.map((row) => (
              <li key={row.label} className="flex justify-between gap-3">
                <span>{row.label}</span>
                <span data-latin-nums="true">{row.clicks}</span>
              </li>
            ))}
            {data.topCtas.length === 0 ? (
              <li className="text-ink-soft">هنوز داده‌ای نیست.</li>
            ) : null}
          </ul>
        </div>
        <div className="border border-ink/15 p-4">
          <h2 className="text-sm font-semibold text-ink">جستجوهای پرتکرار</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.topSearches.map((row) => (
              <li key={row.query} className="flex justify-between gap-3">
                <span>{row.query}</span>
                <span data-latin-nums="true">{row.count}</span>
              </li>
            ))}
            {data.topSearches.length === 0 ? (
              <li className="text-ink-soft">هنوز داده‌ای نیست.</li>
            ) : null}
          </ul>
        </div>
      </section>

      <section className="border border-ink/15 p-4">
        <h2 className="text-sm font-semibold text-ink">رویدادهای اخیر</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {data.recent.map((row) => (
            <li key={row.id} className="flex flex-wrap justify-between gap-2">
              <span>
                {row.eventType}
                {row.label ? ` · ${row.label}` : ""}
              </span>
              <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
                {row.occurredAt.toISOString().slice(0, 16)}
              </span>
            </li>
          ))}
          {data.recent.length === 0 ? (
            <li className="text-ink-soft">هنوز رویدادی نیست.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
