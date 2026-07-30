/**
 * Smart recommendations for blog, news, services, projects (Sprint 15).
 * CMS-first via public loaders; no AI; no ERP CRM Project.
 */

import {
  listPublicBlogArticles,
  listPublicNewsArticles,
} from "@/lib/services/website/public/content";
import { getProjectsContent } from "@/lib/services/website/projects-loader";
import { getServicesContent } from "@/lib/services/website/services-loader";
import { publishedVisibleWhere } from "@/lib/services/website/repository";
import { prisma } from "@/lib/db/prisma";

export type RecommendationItem = {
  id: string;
  kind: "blog" | "news" | "service" | "project";
  title: string;
  summary: string;
  href: string;
  meta?: string;
};

export type RecommendationBundle = {
  blog: RecommendationItem[];
  news: RecommendationItem[];
  services: RecommendationItem[];
  projects: RecommendationItem[];
};

function overlapScore(a: string[], b: string[]): number {
  const setB = new Set(b.map((x) => x.toLowerCase()));
  let score = 0;
  for (const item of a) {
    if (setB.has(item.toLowerCase())) score += 1;
  }
  return score;
}

/**
 * Related content recommendations. Optional seed tags / slug bias the ranking.
 */
export async function getSmartRecommendations(input?: {
  seedTags?: string[];
  excludeSlugs?: string[];
  limit?: number;
}): Promise<RecommendationBundle> {
  const limit = Math.min(8, Math.max(2, input?.limit ?? 4));
  const seedTags = input?.seedTags ?? [];
  const exclude = new Set(input?.excludeSlugs ?? []);

  const [blog, news, servicesContent, projectsContent] = await Promise.all([
    listPublicBlogArticles(1, 40),
    listPublicNewsArticles(1, 40),
    getServicesContent(),
    getProjectsContent(),
  ]);

  const blogItems = blog.items
    .filter((item) => !exclude.has(item.slug))
    .map((item) => ({
      item,
      score: overlapScore(seedTags, item.tags) * 3,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => ({
      id: `blog:${item.slug}`,
      kind: "blog" as const,
      title: item.title,
      summary: item.summary,
      href: `/blog/${item.slug}`,
      meta: item.tags.slice(0, 2).join(" · ") || undefined,
    }));

  const newsItems = news.items
    .filter((item) => !exclude.has(item.slug))
    .map((item) => ({
      item,
      score: overlapScore(seedTags, item.tags) * 3,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => ({
      id: `news:${item.slug}`,
      kind: "news" as const,
      title: item.title,
      summary: item.summary,
      href: `/news/${item.slug}`,
    }));

  const services = servicesContent.services
    .filter((item) => !exclude.has(item.slug))
    .slice(0, limit)
    .map((item) => ({
      id: `service:${item.slug}`,
      kind: "service" as const,
      title: item.title,
      summary: item.summary,
      href: `/services/${item.slug}`,
      meta: item.code,
    }));

  const projects = projectsContent.projects
    .filter((item) => !exclude.has(item.slug))
    .slice(0, limit)
    .map((item) => ({
      id: `project:${item.slug}`,
      kind: "project" as const,
      title: item.title,
      summary: item.summary,
      href: `/projects/${item.slug}`,
      meta: item.discipline,
    }));

  return {
    blog: blogItems,
    news: newsItems,
    services,
    projects,
  };
}

/** Popular paths from analytics for “trending content” widgets. */
export async function getTrendingContentPaths(days = 14, limit = 6) {
  const since = new Date(Date.now() - Math.max(1, days) * 24 * 60 * 60 * 1000);
  const rows = await prisma.websiteAnalyticsEvent.groupBy({
    by: ["path"],
    where: {
      eventType: "page_view",
      occurredAt: { gte: since },
      path: { not: null },
    },
    _count: { _all: true },
    orderBy: { _count: { path: "desc" } },
    take: limit * 3,
  });

  return rows
    .filter((row) => {
      const path = row.path ?? "";
      return (
        path.startsWith("/blog/") ||
        path.startsWith("/news/") ||
        path === "/services" ||
        path === "/projects" ||
        path.startsWith("/lp/")
      );
    })
    .slice(0, limit)
    .map((row) => ({ path: row.path!, count: row._count._all }));
}

/** Featured published posts for contextual CTAs. */
export async function getFeaturedPublishedPosts(limit = 3) {
  return prisma.websitePost.findMany({
    where: { ...publishedVisibleWhere(), featured: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: {
      kind: true,
      slug: true,
      title: true,
      summary: true,
    },
  });
}
