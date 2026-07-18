import { WebsiteConversionBand } from "@/components/website/website-conversion-band";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import {
  WebsiteSiteSearchForm,
  WebsiteSiteSearchResults,
} from "@/components/website/website-site-search";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { recordWebsiteAnalyticsEvent } from "@/lib/services/website/analytics";
import { websiteConversionCta } from "@/lib/website/cta-content";
import {
  buildBreadcrumbJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/website/seo";
import { searchWebsiteContent } from "@/lib/website/site-search";

type SiteSearchPageViewProps = {
  query: string;
};

/**
 * Public website search — marketing content only (never ERP federated search).
 */
export async function SiteSearchPageView({ query }: SiteSearchPageViewProps) {
  const result = await searchWebsiteContent(query);
  if (query.trim()) {
    try {
      await recordWebsiteAnalyticsEvent({
        eventType: "search",
        path: "/site-search",
        label: query.trim().slice(0, 80),
        metadata: { total: result.total },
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
        description="جستجو در وبلاگ، اخبار، خدمات، پروژه‌ها و پرسش‌های متداول — بدون دسترسی به داده‌های پرتال داخلی."
        ctas={[
          { href: "/blog", label: "وبلاگ", variant: "secondary" },
          { href: "/news", label: "اخبار", variant: "secondary" },
        ]}
      />

      <WebsiteSection
        eyebrow="// QUERY"
        title="عبارت جستجو"
        description="نتایج فقط از محتوای عمومی وب‌سایت ساخته می‌شوند."
        tone="paper"
      >
        <WebsiteSiteSearchForm initialQuery={query} />
        <div className="mt-10">
          <WebsiteSiteSearchResults query={result.query} items={result.items} />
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
