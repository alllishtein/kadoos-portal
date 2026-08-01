import {
  WebsiteArticleCard,
} from "@/components/website/website-article-card";
import { WebsiteConversionBand } from "@/components/website/website-conversion-band";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsitePagination } from "@/components/website/website-pagination";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { listPublicBlogArticles } from "@/lib/services/website/public/content";
import { blogHero } from "@/lib/website/blog-content";
import { websiteConversionCta } from "@/lib/website/cta-content";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
} from "@/lib/website/seo";

type BlogIndexViewProps = {
  page?: number;
};

/**
 * Blog index — CMS published posts with static fallback.
 */
export async function BlogIndexView({ page = 1 }: BlogIndexViewProps) {
  const pagination = await listPublicBlogArticles(page);

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildOrganizationJsonLd(),
          buildBreadcrumbJsonLd([{ name: "وبلاگ", path: "/blog" }]),
        ]}
      />
      <WebsiteBreadcrumb code="BLG" items={[{ label: "وبلاگ" }]} />

      <WebsiteHero
        eyebrow={blogHero.eyebrow}
        title={blogHero.title}
        description={blogHero.description}
        ctas={[
          {
            href: blogHero.primaryCta.href,
            label: blogHero.primaryCta.label,
            variant: "signal",
          },
          {
            href: blogHero.secondaryCta.href,
            label: blogHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow="// ARTICLES"
        title="مقالات تخصصی"
        description="یادداشت‌های تخصصی مهندسی برای کارفرمایان و تیم‌های پروژه — به‌روزرسانی منظم برای کشف ارگانیک و آموزش عملی."
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pagination.items.map((article) => (
            <WebsiteArticleCard
              key={article.slug}
              article={{
                href: `/blog/${article.slug}`,
                title: article.title,
                summary: article.summary,
                dateLabel: article.publishDateLabel,
                coverLabel: article.coverLabel,
                coverImageUrl: article.coverImageUrl,
                tags: article.tags,
                meta: article.author,
              }}
            />
          ))}
        </div>
        <WebsitePagination pagination={pagination} hrefBase="/blog" />
      </WebsiteSection>

      <WebsiteConversionBand
        eyebrow={websiteConversionCta.cooperate.eyebrow}
        title={websiteConversionCta.cooperate.title}
        description={websiteConversionCta.cooperate.description}
        ctas={[
          {
            href: websiteConversionCta.cooperate.primary.href,
            label: websiteConversionCta.cooperate.primary.label,
            variant: "signal",
          },
          {
            href: websiteConversionCta.cooperate.secondary.href,
            label: websiteConversionCta.cooperate.secondary.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteStickyCta />
    </>
  );
}
