/**
 * Public SEO loader — CMS WebsiteSeo + settings, fallback to static buildWebsiteMetadata.
 */

import type { Metadata } from "next";

import { COMPANY_LOGO_PATH } from "@/lib/brand/constants";
import {
  COMPANY_ADDRESS_FA,
  COMPANY_PRIMARY_PHONE,
} from "@/lib/constants/company";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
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

type SeoRow = {
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  canonicalPath: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
  jsonLd: Prisma.JsonValue | null;
  sitemapInclude: boolean;
};

export async function resolvePageSeo(
  pageSlug: string,
): Promise<(SeoRow & { source: "cms" | "default" }) | null> {
  const page = await loadPublishedPage(pageSlug);
  if (!page?.seo) return null;
  return {
    ...page.seo,
    source: "cms",
  };
}

async function resolvePostSeo(postId: string): Promise<SeoRow | null> {
  return prisma.websiteSeo.findUnique({
    where: { postId },
    select: {
      metaTitle: true,
      metaDescription: true,
      ogTitle: true,
      ogDescription: true,
      twitterTitle: true,
      twitterDescription: true,
      canonicalPath: true,
      robotsIndex: true,
      robotsFollow: true,
      jsonLd: true,
      sitemapInclude: true,
    },
  });
}

async function resolvePostSeoByPath(path: string): Promise<SeoRow | null> {
  const match = path.match(/^\/(blog|news)\/([^/?#]+)/);
  if (!match) return null;
  const kind = match[1] === "blog" ? "BLOG" : "NEWS";
  const slug = match[2];
  const post = await prisma.websitePost.findFirst({
    where: { kind, slug, status: "PUBLISHED", deletedAt: null },
    select: { seo: true },
  });
  return post?.seo ?? null;
}

/**
 * Custom CMS JSON-LD payload for a published page (if editors stored one).
 */
export async function resolvePageCustomJsonLd(
  pageSlug: string,
): Promise<Record<string, unknown> | Record<string, unknown>[] | null> {
  const seo = await resolvePageSeo(pageSlug);
  if (!seo?.jsonLd || typeof seo.jsonLd !== "object") return null;
  return seo.jsonLd as Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Organization / WebSite extras from WebsiteSetting (social, contact, logo).
 */
export async function resolveOrganizationExtras(): Promise<{
  logoUrl: string | null;
  sameAs: string[];
  email: string | null;
  telephone: string | null;
  address: string | null;
}> {
  const [social, contact, defaultSeo] = await Promise.all([
    getWebsiteSettingJson<Record<string, string>>("socialLinks", {}),
    getWebsiteSettingJson<{ email?: string; phone?: string; address?: string }>(
      "contactInfo",
      {},
    ),
    getWebsiteSettingJson<{ logoUrl?: string }>("defaultSeo", {}),
  ]);

  const sameAs = Object.values(social).filter(
    (href) => typeof href === "string" && href.trim().startsWith("http"),
  );

  return {
    logoUrl: defaultSeo.logoUrl?.trim() || COMPANY_LOGO_PATH,
    sameAs,
    email: contact.email?.trim() || null,
    telephone: contact.phone?.trim() || COMPANY_PRIMARY_PHONE.tel,
    address: contact.address?.trim() || COMPANY_ADDRESS_FA,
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
    ogImage?: string;
  }>("defaultSeo", {});

  let title = input.title;
  let description = input.description;
  let noIndex = input.noIndex ?? false;
  let path = input.path;
  let images = input.images;
  let ogTitle = input.ogTitle ?? null;
  let ogDescription = input.ogDescription ?? null;
  let twitterTitle = input.twitterTitle ?? null;
  let twitterDescription = input.twitterDescription ?? null;

  let seo: SeoRow | null = null;
  if (input.pageSlug) {
    seo = await resolvePageSeo(input.pageSlug);
  } else if (input.postId) {
    seo = await resolvePostSeo(input.postId);
  } else if (input.path) {
    seo = await resolvePostSeoByPath(input.path);
  }

  if (seo) {
    title = seo.metaTitle?.trim() || title;
    description = seo.metaDescription?.trim() || description;
    path = seo.canonicalPath?.trim() || path;
    noIndex = !seo.robotsIndex;
    ogTitle = seo.ogTitle?.trim() || ogTitle;
    ogDescription = seo.ogDescription?.trim() || ogDescription;
    twitterTitle = seo.twitterTitle?.trim() || twitterTitle;
    twitterDescription = seo.twitterDescription?.trim() || twitterDescription;
  }

  if (!description && defaults.metaDescription) {
    description = defaults.metaDescription;
  }
  if (!title && defaults.metaTitle) {
    title = defaults.metaTitle;
  }
  if ((!images || images.length === 0) && defaults.ogImage) {
    images = [defaults.ogImage];
  }
  // Final fallback to DEFAULT_OG_IMAGE_PATH happens inside buildWebsiteMetadata.

  return buildWebsiteMetadata({
    ...input,
    title,
    description,
    path,
    noIndex,
    images,
    ogTitle,
    ogDescription,
    twitterTitle,
    twitterDescription,
  });
}
