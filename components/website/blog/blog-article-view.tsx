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
import type { BlogArticle } from "@/lib/website/blog-content";
import { getPublicRelatedBlogArticles } from "@/lib/services/website/public/content";
import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from "@/lib/website/seo";

type BlogArticleViewProps = {
  article: BlogArticle;
};

/**
 * Blog article detail — CMS-ready body + related (CMS/static).
 */
export async function BlogArticleView({ article }: BlogArticleViewProps) {
  const [related, recommendations] = await Promise.all([
    getPublicRelatedBlogArticles(article),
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
            { name: "وبلاگ", path: "/blog" },
            { name: article.title, path: `/blog/${article.slug}` },
          ]),
          buildArticleJsonLd({
            title: article.title,
            description: article.summary,
            path: `/blog/${article.slug}`,
            publishDateIso: article.publishDateIso,
            modifiedDateIso: article.modifiedDateIso,
            author: article.author,
            tags: article.tags,
            image: article.coverImageUrl,
          }),
        ]}
      />

      <WebsiteBreadcrumb
        code="BLG"
        items={[
          { label: "وبلاگ", href: "/blog" },
          { label: article.title },
        ]}
      />

      <header className="border-b border-ink/10 bg-paper">
        <WebsiteContainer width="article" className="py-12 sm:py-16">
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {"// ARTICLE"}
          </p>
          <h1 className="website-h1 text-ink">
            {article.title}
          </h1>
          <p className="website-body mt-4 text-ink-soft">
            {article.summary}
          </p>
          <WebsiteArticleCxTools
            kind="blog"
            slug={article.slug}
            title={article.title}
            summary={article.summary}
          />
          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 website-caption text-ink-soft">
            <div>
              <dt className="inline">نویسنده: </dt>
              <dd className="inline text-ink">{article.author}</dd>
            </div>
            <div>
              <dt className="inline">تاریخ: </dt>
              <dd className="inline" data-latin-nums="true">
                {article.publishDateLabel}
              </dd>
            </div>
          </dl>
          {article.tags.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <li
                  key={tag}
                  className="border border-ink/15 px-2 py-0.5 website-caption text-ink-soft"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
        </WebsiteContainer>
      </header>

      <WebsiteSection tone="paper" contained={false} className="!py-0">
        <WebsiteContainer width="article" className="py-10">
          <WebsiteCoverPlaceholder
            label={article.coverLabel}
            imageUrl={article.coverImageUrl}
            className="mb-10"
          />
          <WebsiteArticleBody paragraphs={article.body} />
          <WebsiteInlineCta
            className="mt-12"
            title="آمادهٔ همکاری یا گفت‌وگو هستید؟"
            description="مسیر رسمی همکاری یا تماس با تیم مهندسی."
            primary={{ href: "/cooperate", label: "درخواست همکاری" }}
            secondary={{ href: "/contact", label: "تماس با ما" }}
          />
        </WebsiteContainer>
      </WebsiteSection>

      {related.length > 0 ? (
        <WebsiteSection
          eyebrow="// RELATED"
          title="مقالات مرتبط"
          description="ادامهٔ مطالعه در موضوعات نزدیک."
          tone="paper-dim"
        >
          <WebsiteRelatedArticles
            title=""
            items={related.map((item) => ({
              href: `/blog/${item.slug}`,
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
