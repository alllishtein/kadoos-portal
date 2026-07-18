import { WebsiteArticleCard } from "@/components/website/website-article-card";
import { WebsiteConversionBand } from "@/components/website/website-conversion-band";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsitePagination } from "@/components/website/website-pagination";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { listPublicNewsArticles } from "@/lib/services/website/public/content";
import { websiteConversionCta } from "@/lib/website/cta-content";
import {
  newsCategoryLabels,
  newsHero,
} from "@/lib/website/news-content";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
} from "@/lib/website/seo";

type NewsIndexViewProps = {
  page?: number;
};

/**
 * News index — CMS published news with static fallback.
 */
export async function NewsIndexView({ page = 1 }: NewsIndexViewProps) {
  const pagination = await listPublicNewsArticles(page);

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildOrganizationJsonLd(),
          buildBreadcrumbJsonLd([{ name: "اخبار", path: "/news" }]),
        ]}
      />
      <WebsiteBreadcrumb code="NWS" items={[{ label: "اخبار" }]} />

      <WebsiteHero
        eyebrow={newsHero.eyebrow}
        title={newsHero.title}
        description={newsHero.description}
        ctas={[
          {
            href: newsHero.primaryCta.href,
            label: newsHero.primaryCta.label,
            variant: "signal",
          },
          {
            href: newsHero.secondaryCta.href,
            label: newsHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow="// UPDATES"
        title="آخرین اخبار"
        description="اطلاعیه‌های عمومی — منبع CMS در صورت انتشار."
        tone="paper"
      >
        <ul className="mb-8 flex flex-wrap gap-2" aria-label="دسته‌های خبر">
          {Object.entries(newsCategoryLabels).map(([id, label]) => (
            <li
              key={id}
              className="border border-ink/15 bg-paper-dim px-3 py-1.5 website-caption text-ink"
            >
              {label}
            </li>
          ))}
        </ul>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pagination.items.map((article) => (
            <WebsiteArticleCard
              key={article.slug}
              article={{
                href: `/news/${article.slug}`,
                title: article.title,
                summary: article.summary,
                dateLabel: article.publishDateLabel,
                coverLabel: article.coverLabel,
                tags: article.tags,
                meta: newsCategoryLabels[article.category],
              }}
            />
          ))}
        </div>
        <WebsitePagination pagination={pagination} hrefBase="/news" />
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

      <WebsiteStickyCta />
    </>
  );
}
