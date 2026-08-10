/**
 * Public website content loaders — CMS first, static fallback.
 * Used by marketing pages; never imports admin permissions.
 */

import type { PaginationResult } from "@/lib/website/pagination";
import {
  getBlogArticle as getStaticBlogArticle,
  getRelatedBlogArticles as getStaticRelatedBlog,
  listBlogArticlesPage as listStaticBlogPage,
  type BlogArticle,
  websiteBlogArticles,
} from "@/lib/website/blog-content";
import {
  getNewsArticle as getStaticNewsArticle,
  getRelatedNewsArticles as getStaticRelatedNews,
  listNewsArticlesPage as listStaticNewsPage,
  type NewsArticle,
  websiteNewsArticles,
} from "@/lib/website/news-content";
import { prisma } from "@/lib/db/prisma";
import { publishedVisibleWhere } from "../repository";

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    return [value];
  }
  return [];
}

function formatJalaliFallback(iso: string | Date | null): string {
  if (!iso) return "—";
  const date = typeof iso === "string" ? new Date(iso) : iso;
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

async function hasPublishedPosts(kind: "BLOG" | "NEWS"): Promise<boolean> {
  const count = await prisma.websitePost.count({
    where: { kind, ...publishedVisibleWhere() },
  });
  return count > 0;
}

function mapDbPostToBlog(post: {
  slug: string;
  title: string;
  summary: string;
  body: unknown;
  author: { name: string } | null;
  publishedAt: Date | null;
  updatedAt: Date;
  coverLabel: string | null;
  coverMediaId: string | null;
  tags: { tag: { title: string } }[];
  relatedFrom: { toPost: { slug: string } }[];
}): BlogArticle {
  const publishDateIso = (post.publishedAt ?? new Date()).toISOString();
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    body: asStringArray(post.body),
    author: post.author?.name ?? "گروه مهندسین کادوس",
    publishDateIso,
    modifiedDateIso: post.updatedAt.toISOString(),
    publishDateLabel: formatJalaliFallback(post.publishedAt),
    coverLabel: post.coverLabel ?? "تصویر مطلب",
    coverImageUrl: post.coverMediaId
      ? `/api/website/media/${post.coverMediaId}`
      : null,
    tags: post.tags.map((item) => item.tag.title),
    relatedSlugs: post.relatedFrom.map((item) => item.toPost.slug),
  };
}

function mapDbPostToNews(post: {
  slug: string;
  title: string;
  summary: string;
  body: unknown;
  author: { name: string } | null;
  publishedAt: Date | null;
  updatedAt: Date;
  coverLabel: string | null;
  coverMediaId: string | null;
  tags: { tag: { title: string } }[];
  relatedFrom: { toPost: { slug: string } }[];
  category: { slug: string } | null;
}): NewsArticle {
  const categorySlug = post.category?.slug;
  const category =
    categorySlug === "project" ||
    categorySlug === "recruitment" ||
    categorySlug === "event" ||
    categorySlug === "announcement"
      ? categorySlug
      : "announcement";

  const publishDateIso = (post.publishedAt ?? new Date()).toISOString();
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    body: asStringArray(post.body),
    author: post.author?.name ?? "روابط عمومی",
    publishDateIso,
    modifiedDateIso: post.updatedAt.toISOString(),
    publishDateLabel: formatJalaliFallback(post.publishedAt),
    coverLabel: post.coverLabel ?? "تصویر خبر",
    coverImageUrl: post.coverMediaId
      ? `/api/website/media/${post.coverMediaId}`
      : null,
    category,
    tags: post.tags.map((item) => item.tag.title),
    relatedSlugs: post.relatedFrom.map((item) => item.toPost.slug),
  };
}

const publicPostInclude = {
  author: true,
  category: true,
  tags: { include: { tag: true } },
  relatedFrom: { include: { toPost: { select: { slug: true } } } },
} as const;

export async function listPublicBlogArticles(
  page = 1,
  pageSize = 6,
): Promise<PaginationResult<BlogArticle>> {
  if (!(await hasPublishedPosts("BLOG"))) {
    return listStaticBlogPage(page, pageSize);
  }

  const where = {
    kind: "BLOG" as const,
    ...publishedVisibleWhere(),
  };
  const pageSafe = Math.max(1, page);
  const sizeSafe = Math.max(1, pageSize);
  const [total, rows] = await Promise.all([
    prisma.websitePost.count({ where }),
    prisma.websitePost.findMany({
      where,
      include: publicPostInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (pageSafe - 1) * sizeSafe,
      take: sizeSafe,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / sizeSafe));
  return {
    items: rows.map(mapDbPostToBlog),
    page: pageSafe,
    pageSize: sizeSafe,
    total,
    totalPages,
    hasPrevious: pageSafe > 1,
    hasNext: pageSafe < totalPages,
  };
}

export async function getPublicBlogArticle(
  slug: string,
): Promise<BlogArticle | undefined> {
  if (!(await hasPublishedPosts("BLOG"))) {
    return getStaticBlogArticle(slug);
  }

  const post = await prisma.websitePost.findFirst({
    where: { kind: "BLOG", slug, ...publishedVisibleWhere() },
    include: publicPostInclude,
  });
  if (!post) {
    return undefined;
  }
  return mapDbPostToBlog(post);
}

export async function getPublicRelatedBlogArticles(
  article: BlogArticle,
): Promise<BlogArticle[]> {
  if (!(await hasPublishedPosts("BLOG"))) {
    return getStaticRelatedBlog(article);
  }
  const related = await Promise.all(
    article.relatedSlugs.map((slug) => getPublicBlogArticle(slug)),
  );
  return related.filter((item): item is BlogArticle => Boolean(item));
}

export async function listPublicNewsArticles(
  page = 1,
  pageSize = 6,
): Promise<PaginationResult<NewsArticle>> {
  if (!(await hasPublishedPosts("NEWS"))) {
    return listStaticNewsPage(page, pageSize);
  }

  const where = {
    kind: "NEWS" as const,
    ...publishedVisibleWhere(),
  };
  const pageSafe = Math.max(1, page);
  const sizeSafe = Math.max(1, pageSize);
  const [total, rows] = await Promise.all([
    prisma.websitePost.count({ where }),
    prisma.websitePost.findMany({
      where,
      include: publicPostInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (pageSafe - 1) * sizeSafe,
      take: sizeSafe,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / sizeSafe));
  return {
    items: rows.map(mapDbPostToNews),
    page: pageSafe,
    pageSize: sizeSafe,
    total,
    totalPages,
    hasPrevious: pageSafe > 1,
    hasNext: pageSafe < totalPages,
  };
}

export async function getPublicNewsArticle(
  slug: string,
): Promise<NewsArticle | undefined> {
  if (!(await hasPublishedPosts("NEWS"))) {
    return getStaticNewsArticle(slug);
  }

  const post = await prisma.websitePost.findFirst({
    where: { kind: "NEWS", slug, ...publishedVisibleWhere() },
    include: publicPostInclude,
  });
  if (!post) {
    return undefined;
  }
  return mapDbPostToNews(post);
}

export async function getPublicRelatedNewsArticles(
  article: NewsArticle,
): Promise<NewsArticle[]> {
  if (!(await hasPublishedPosts("NEWS"))) {
    return getStaticRelatedNews(article);
  }
  const related = await Promise.all(
    article.relatedSlugs.map((slug) => getPublicNewsArticle(slug)),
  );
  return related.filter((item): item is NewsArticle => Boolean(item));
}

export async function getPublicBlogSlugs(): Promise<string[]> {
  if (!(await hasPublishedPosts("BLOG"))) {
    return websiteBlogArticles.map((item) => item.slug);
  }
  const rows = await prisma.websitePost.findMany({
    where: { kind: "BLOG", ...publishedVisibleWhere() },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
}

export async function getPublicNewsSlugs(): Promise<string[]> {
  if (!(await hasPublishedPosts("NEWS"))) {
    return websiteNewsArticles.map((item) => item.slug);
  }
  const rows = await prisma.websitePost.findMany({
    where: { kind: "NEWS", ...publishedVisibleWhere() },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
}

/**
 * Load published page sections by slug. Returns null when CMS page missing/unpublished
 * so callers keep using static content modules.
 */
export async function getPublishedPageSections(slug: string) {
  const page = await prisma.websitePage.findFirst({
    where: { slug, ...publishedVisibleWhere() },
    include: {
      sections: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
      },
      seo: true,
    },
  });
  if (!page) {
    return null;
  }
  return page;
}
