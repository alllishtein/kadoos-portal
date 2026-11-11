import type { MetadataRoute } from "next";

import { prisma } from "@/lib/db/prisma";
import { isCustomPageSlug } from "@/lib/services/website/custom-page-loader";
import {
  getPublicProjectSlugs,
} from "@/lib/services/website/projects-loader";
import {
  getPublicServiceSlugs,
} from "@/lib/services/website/services-loader";
import {
  getWebsiteOrigin,
  getWebsiteSitemapEntries,
  toAbsoluteUrl,
} from "@/lib/website/seo";
import { websiteLog } from "@/lib/website/log";

/**
 * Sitemap — static marketing paths + CMS-published blog/news (honors sitemapInclude).
 * Does not include authenticated ERP routes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  void getWebsiteOrigin();

  const staticEntries = getWebsiteSitemapEntries().map((entry) => ({
    url: toAbsoluteUrl(entry.path),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  try {
    const posts = await prisma.websitePost.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        OR: [
          { seo: null },
          { seo: { sitemapInclude: true } },
        ],
      },
      select: {
        kind: true,
        slug: true,
        updatedAt: true,
        publishedAt: true,
      },
      orderBy: { publishedAt: "desc" },
      take: 5000,
    });

    const landings = await prisma.websitePage.findMany({
      where: {
        pageKind: "LANDING",
        status: "PUBLISHED",
        deletedAt: null,
        OR: [{ seo: null }, { seo: { sitemapInclude: true } }],
      },
      select: { slug: true, updatedAt: true, publishedAt: true },
      take: 500,
    });

    const postEntries = posts.map((post) => ({
      url: toAbsoluteUrl(
        post.kind === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`,
      ),
      changeFrequency: (post.kind === "BLOG" ? "monthly" : "weekly") as
        | "monthly"
        | "weekly",
      priority: 0.7,
      lastModified: post.updatedAt ?? post.publishedAt ?? undefined,
    }));

    const landingEntries = landings.map((page) => ({
      url: toAbsoluteUrl(`/lp/${page.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.75,
      lastModified: page.updatedAt ?? page.publishedAt ?? undefined,
    }));

    const customPages = await prisma.websitePage.findMany({
      where: {
        pageKind: "SYSTEM",
        status: "PUBLISHED",
        deletedAt: null,
        OR: [{ seo: null }, { seo: { sitemapInclude: true } }],
      },
      select: { slug: true, updatedAt: true, publishedAt: true },
      take: 500,
    });
    const customPageEntries = customPages
      .filter((page) => isCustomPageSlug(page.slug))
      .map((page) => ({
        url: toAbsoluteUrl(`/${page.slug}`),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        lastModified: page.updatedAt ?? page.publishedAt ?? undefined,
      }));

    const [serviceSlugs, projectSlugs] = await Promise.all([
      getPublicServiceSlugs(),
      getPublicProjectSlugs(),
    ]);

    const serviceEntries = serviceSlugs.map((slug) => ({
      url: toAbsoluteUrl(`/services/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));

    const projectEntries = projectSlugs.map((slug) => ({
      url: toAbsoluteUrl(`/projects/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));

    return [
      ...staticEntries,
      ...postEntries,
      ...landingEntries,
      ...customPageEntries,
      ...serviceEntries,
      ...projectEntries,
    ];
  } catch (error) {
    websiteLog("warn", "sitemap.cms_fallback", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return staticEntries;
  }
}
