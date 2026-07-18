import { WebsiteConversionBand } from "@/components/website/website-conversion-band";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteSiteSearchFormAdvanced } from "@/components/website/website-site-search-advanced";
import { WebsiteSiteSearchResults } from "@/components/website/website-site-search";
import { WebsiteRecentlyViewedList } from "@/components/website/website-recently-viewed";
import { WebsiteRecommendationsGrid } from "@/components/website/website-recommendations-grid";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { recordWebsiteAnalyticsEvent } from "@/lib/services/website/analytics";
import {
  getTrendingSearchQueries,
  searchWebsiteContentAdvanced,
} from "@/lib/services/website/public-search";
import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import { websiteConversionCta } from "@/lib/website/cta-content";
import {
  buildBreadcrumbJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/website/seo";

type SiteSearchPageViewProps = {
  query: string;
};

/**
 * Public website search — marketing content only (never ERP federated search).
 * Sprint 15: advanced / fuzzy / trending / suggestions.
 */
export async function SiteSearchPageView({ query }: SiteSearchPageViewProps) {
  const [result, recommendations, trending] = await Promise.all([
    searchWebsiteContentAdvanced(query),
    getSmartRecommendations({ limit: 3 }),
    getTrendingSearchQueries(14, 6),
  ]);

  if (query.trim()) {
    try {
      await recordWebsiteAnalyticsEvent({
        eventType: "search",
        path: "/site-search",
        label: query.trim().slice(0, 80),
        metadata: { total: result.total, mode: result.mode },
      });
    } catch {
      // ignore analytics failures
    }
  }

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildWebSiteJsonLd(),
          buildBreadcrumbJsonLd([{ name: "جستجو", path: "/site-search" }]),
        ]}
      />
      <WebsiteBreadcrumb code="SRC" items={[{ label: "جستجو" }]} />

      <WebsiteHero
        eyebrow="// SITE SEARCH"
        title="جستجوی وب‌سایت"
        description="پیشنهاد خودکار، جستجوی تقریبی، ترندها و پیشنهادهای مرتبط — فقط محتوای عمومی."
        ctas={[
          { href: "/blog", label: "وبلاگ", variant: "secondary" },
          { href: "/favorites", label: "علاقه‌مندی‌ها", variant: "secondary" },
        ]}
      />

      <WebsiteSection
        eyebrow="// QUERY"
        title="عبارت جستجو"
        description="نتایج فقط از محتوای عمومی وب‌سایت ساخته می‌شوند."
        tone="paper"
      >
        <WebsiteSiteSearchFormAdvanced initialQuery={query} />
        {result.mode === "fuzzy" && result.items.length > 0 ? (
          <p className="mt-3 text-xs text-ink-soft">
            نتایج تقریبی برای نزدیک‌ترین مطابقت نمایش داده شده‌اند.
          </p>
        ) : null}
        <div className="mt-10">
          <WebsiteSiteSearchResults query={result.query} items={result.items} />
        </div>
        {!query && trending.length > 0 ? (
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-ink">جستجوهای پرطرفدار</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {trending.map((item) => (
                <li key={item.query}>
                  <a
                    href={`/site-search?q=${encodeURIComponent(item.query)}`}
                    className="border border-ink/15 px-2 py-1 text-xs text-ink hover:border-ink/30"
                  >
                    {item.query}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <WebsiteRecommendationsGrid data={recommendations} />
          <WebsiteRecentlyViewedList />
        </div>
      </WebsiteSection>

      <WebsiteConversionBand
        eyebrow={websiteConversionCta.contact.eyebrow}
        title={websiteConversionCta.contact.title}
        description={websiteConversionCta.contact.description}
        ctas={[
          {
            href: websiteConversionCta.contact.primary.href,
            label: websiteConversionCta.contact.primary.label,
            variant: "primary",
          },
          {
            href: websiteConversionCta.cooperate.primary.href,
            label: websiteConversionCta.cooperate.primary.label,
            variant: "signal",
          },
        ]}
      />
    </>
  );
}
