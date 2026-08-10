import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticleView } from "@/components/website/blog/blog-article-view";
import {
  getPublicBlogArticle,
  getPublicBlogSlugs,
} from "@/lib/services/website/public/content";
import { buildCmsMetadata } from "@/lib/services/website/seo-loader";
import { buildWebsiteMetadata } from "@/lib/website/seo";

type BlogArticlePageProps = {
  params: Promise<{ slug: string }>;
};

/** CMS posts are published after image build — always render from DB at request time. */
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  try {
    const slugs = await getPublicBlogSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    // Build without live DB (Docker image) — pages render on demand.
    return [];
  }
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublicBlogArticle(slug);
  if (!article) {
    return buildWebsiteMetadata({
      title: "مقاله یافت نشد",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildCmsMetadata({
    title: article.title,
    description: article.summary,
    path: `/blog/${article.slug}`,
    type: "article",
    publishedTime: article.publishDateIso,
    modifiedTime: article.modifiedDateIso ?? article.publishDateIso,
    authors: [article.author],
    tags: article.tags,
    // Cover URL as-is (CMS media or public path). No dedicated 1200×630 crop pipeline —
    // crawlers accept native aspect; default OG fills pages without a cover.
    images: article.coverImageUrl ? [article.coverImageUrl] : undefined,
  });
}

/**
 * Blog article — CMS public loader with static fallback.
 */
export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const article = await getPublicBlogArticle(slug);
  if (!article) {
    notFound();
  }
  return <BlogArticleView article={article} />;
}
