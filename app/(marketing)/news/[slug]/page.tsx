import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NewsArticleView } from "@/components/website/news/news-article-view";
import {
  getPublicNewsArticle,
  getPublicNewsSlugs,
} from "@/lib/services/website/public/content";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";
import { buildWebsiteMetadata } from "@/lib/website/seo";

type NewsArticlePageProps = {
  params: Promise<{ slug: string }>;
};

/** CMS posts are published after image build — always render from DB at request time. */
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  try {
    const slugs = await getPublicNewsSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicNewsArticle(slug);
  if (!article) {
    return buildWebsiteMetadata({
      title: "خبر یافت نشد",
      path: `/news/${slug}`,
      noIndex: true,
    });
  }

  return buildCmsMetadata({
    title: article.title,
    description: article.summary,
    path: `/news/${article.slug}`,
    type: "article",
    publishedTime: article.publishDateIso,
    modifiedTime: article.modifiedDateIso ?? article.publishDateIso,
    authors: [article.author],
    tags: article.tags,
    // Cover URL as-is — see blog/[slug] metadata note (no OG crop pipeline).
    images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
  });
}

/**
 * News article — CMS public loader with static fallback.
 */
export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  const article = await getPublicNewsArticle(slug);
  if (!article) {
    notFound();
  }
  return <NewsArticleView article={article} />;
}
