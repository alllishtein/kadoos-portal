import type { MetadataRoute } from "next";

import { getBlogSlugs } from "@/lib/services/website/blog-loader";
import { getNewsSlugs } from "@/lib/services/website/news-loader";
import {
  getWebsiteOrigin,
  getWebsiteSitemapEntries,
  toAbsoluteUrl,
} from "@/lib/website/seo";

/**
 * Sitemap — static marketing paths + CMS-published blog/news slugs.
 * Does not include authenticated ERP routes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  void getWebsiteOrigin();

  const staticEntries = getWebsiteSitemapEntries().map((entry) => ({
    url: toAbsoluteUrl(entry.path),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const [blogSlugs, newsSlugs] = await Promise.all([
    getBlogSlugs(),
    getNewsSlugs(),
  ]);

  const blogEntries = blogSlugs.map((slug) => ({
    url: toAbsoluteUrl(`/blog/${slug}`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const newsEntries = newsSlugs.map((slug) => ({
    url: toAbsoluteUrl(`/news/${slug}`),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticEntries, ...blogEntries, ...newsEntries];
}
