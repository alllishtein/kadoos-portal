import {
  WebsiteArticleBody,
  WebsiteRelatedArticles,
} from "@/components/website/website-article-card";
import { WebsiteCoverPlaceholder } from "@/components/website/website-cover-placeholder";
import { WebsiteInlineCta } from "@/components/website/website-conversion-band";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteContainer } from "@/components/website/website-container";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { WebsiteArticleCxTools } from "@/components/website/website-article-cx-tools";
import { WebsiteRecommendationsGrid } from "@/components/website/website-recommendations-grid";
import type { NewsArticle } from "@/lib/website/news-content";
import { newsCategoryLabels } from "@/lib/website/news-content";
import { getPublicRelatedNewsArticles } from "@/lib/services/website/public/content";
import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from "@/lib/website/seo";

type NewsArticleViewProps = {
  article: NewsArticle;
};

/**
 * News article detail — CMS/static related loader.
 */
export async function NewsArticleView({ article }: NewsArticleViewProps) {
  const [related, recommendations] = await Promise.all([
    getPublicRelatedNewsArticles(article),
    getSmartRecommendations({
      seedTags: article.tags,
      excludeSlugs: [article.slug],
      limit: 3,
    }),
  ]);

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "اخبار", path: "/news" },
            { name: article.title, path: `/news/${article.slug}` },
          ]),
          buildArticleJsonLd({
            title: article.title,
            description: article.summary,
            path: `/news/${article.slug}`,
            publishDateIso: article.publishDateIso,
            modifiedDateIso: article.modifiedDateIso,
            author: article.author,
            tags: article.tags,
            image: article.coverImageUrl,
          }),
        ]}
      />

      <WebsiteBreadcrumb
        code="NWS"
        items={[
          { label: "اخبار", href: "/news" },
          { label: article.title },
        ]}
      />

      <header className="border-b border-ink/10 bg-paper">
        <WebsiteContainer className="py-12 sm:py-16">
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {`// ${newsCategoryLabels[article.category]}`}
          </p>
          <h1 className="website-h1 max-w-[var(--content-max)] text-ink">
            {article.title}
          </h1>
          <p className="website-body mt-4 max-w-[var(--content-max)] text-ink-soft">
            {article.summary}
          </p>
          <WebsiteArticleCxTools
            kind="news"
            slug={article.slug}
            title={article.title}
            summary={article.summary}
          />
          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 website-caption text-ink-soft">
            <div>
              <dt className="inline">منبع: </dt>
              <dd className="inline text-ink">{article.author}</dd>
            </div>
            <div>
              <dt className="inline">تاریخ: </dt>
              <dd className="inline" data-latin-nums="true">
                {article.publishDateLabel}
              </dd>
            </div>
          </dl>
        </WebsiteContainer>
      </header>

      <WebsiteSection tone="paper" contained={false} className="!py-0">
        <WebsiteContainer width="content" className="py-10">
          <WebsiteCoverPlaceholder
            label={article.coverLabel}
            imageUrl={article.coverImageUrl}
            className="mb-10"
          />
          <WebsiteArticleBody paragraphs={article.body} />
          <WebsiteInlineCta
            className="mt-12"
            title="ادامهٔ مسیر"
            description="خدمات، همکاری یا تماس — مسیر مناسب را انتخاب کنید."
            primary={{ href: "/cooperate", label: "درخواست همکاری" }}
            secondary={{ href: "/services", label: "خدمات" }}
          />
        </WebsiteContainer>
      </WebsiteSection>

      {related.length > 0 ? (
        <WebsiteSection
          eyebrow="// RELATED"
          title="اخبار مرتبط"
          description="اطلاعیه‌های نزدیک به این موضوع."
          tone="paper-dim"
        >
          <WebsiteRelatedArticles
            title=""
            items={related.map((item) => ({
              href: `/news/${item.slug}`,
              title: item.title,
              summary: item.summary,
              dateLabel: item.publishDateLabel,
              coverLabel: item.coverLabel,
            }))}
          />
        </WebsiteSection>
      ) : null}

      <WebsiteSection
        eyebrow="// FOR YOU"
        title="پیشنهاد هوشمند"
        description="بر اساس برچسب‌ها و محتوای مرتبط."
        tone="paper"
      >
        <WebsiteRecommendationsGrid data={recommendations} />
      </WebsiteSection>

      <WebsiteStickyCta />
    </>
  );
}
