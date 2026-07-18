/**
 * Public SEO loader — CMS WebsiteSeo + settings, fallback to static buildWebsiteMetadata.
 */

import type { Metadata } from "next";

import {
  buildWebsiteMetadata,
  type WebsitePageMetaInput,
} from "@/lib/website/seo";
import { loadPublishedPage, getWebsiteSettingJson } from "./resolve";

export type CmsMetadataInput = WebsitePageMetaInput & {
  /** WebsitePage.slug when applicable (home, about, …) */
  pageSlug?: string;
  /** WebsitePost id for article SEO */
  postId?: string;
};

export async function resolvePageSeo(
  pageSlug: string,
): Promise<{
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  canonicalPath: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  source: "cms" | "default";
} | null> {
  const page = await loadPublishedPage(pageSlug);
  if (!page?.seo) return null;
  return {
    metaTitle: page.seo.metaTitle,
    metaDescription: page.seo.metaDescription,
    ogTitle: page.seo.ogTitle,
    ogDescription: page.seo.ogDescription,
    canonicalPath: page.seo.canonicalPath,
    robotsIndex: page.seo.robotsIndex,
    robotsFollow: page.seo.robotsFollow,
    source: "cms",
  };
}

/**
 * Build Next.js Metadata with CMS overrides when present.
 */
export async function buildCmsMetadata(
  input: CmsMetadataInput,
): Promise<Metadata> {
  const defaults = await getWebsiteSettingJson<{
    metaTitle?: string;
    metaDescription?: string;
  }>("defaultSeo", {});

  let title = input.title;
  let description = input.description;
  let noIndex = input.noIndex ?? false;
  let path = input.path;
  const images = input.images;

  if (input.pageSlug) {
    const seo = await resolvePageSeo(input.pageSlug);
    if (seo) {
      title = seo.metaTitle?.trim() || title;
      description = seo.metaDescription?.trim() || description;
      path = seo.canonicalPath?.trim() || path;
      noIndex = !seo.robotsIndex;
    }
  }

  if (!description && defaults.metaDescription) {
    description = defaults.metaDescription;
  }
  if (!title && defaults.metaTitle) {
    title = defaults.metaTitle;
  }

  return buildWebsiteMetadata({
    ...input,
    title,
    description,
    path,
    noIndex,
    images,
  });
}
