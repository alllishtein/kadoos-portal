import type { Metadata } from "next";

/** Fixed browser-tab / document `<title>` — brand-first for SEO (not per-page). */
export const DOCUMENT_TAB_TITLE = "مهندسین کادوس";

const SITE_NAME = "گروه مهندسین کادوس";
const DEFAULT_DESCRIPTION =
  "وب‌سایت رسمی گروه مهندسین کادوس — خدمات مهندسی، پروژه‌ها، فرصت‌های همکاری و ارتباط با ما.";
const TWITTER_HANDLE = "@kadoos";

export type WebsitePageMetaInput = {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
  /** Open Graph / Twitter type */
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  /** Absolute or site-relative image paths */
  images?: string[];
  /** Optional CMS social overrides */
  ogTitle?: string | null;
  ogDescription?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
};

export type WebsiteBreadcrumbJsonLdItem = {
  name: string;
  path?: string;
};

/**
 * Resolve public origin for canonical / sitemap / JSON-LD.
 * Prefers explicit site URL, then Auth.js public URL envs.
 */
export function getWebsiteOrigin(): string {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.AUTH_URL ||
    process.env.NEXTAUTH_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  return "https://kadoos.example";
}

export function toAbsoluteUrl(path = "/"): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getWebsiteOrigin()}${normalized}`;
}

/**
 * Build page Metadata for marketing routes (OG, Twitter, robots, canonical).
 */
export function buildWebsiteMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  noIndex = false,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  tags,
  images,
  ogTitle,
  ogDescription,
  twitterTitle,
  twitterDescription,
}: WebsitePageMetaInput): Metadata {
  const canonicalPath = path ?? undefined;
  const canonicalUrl = canonicalPath ? toAbsoluteUrl(canonicalPath) : undefined;
  const ogImages = (images?.length ? images : undefined)?.map((src) => ({
    url: toAbsoluteUrl(src),
  }));

  const resolvedOgTitle = (ogTitle?.trim() || `${title} | ${SITE_NAME}`).slice(
    0,
    120,
  );
  const resolvedOgDescription = (
    ogDescription?.trim() ||
    description ||
    DEFAULT_DESCRIPTION
  ).slice(0, 300);
  const resolvedTwitterTitle = (
    twitterTitle?.trim() ||
    ogTitle?.trim() ||
    `${title} | ${SITE_NAME}`
  ).slice(0, 120);
  const resolvedTwitterDescription = (
    twitterDescription?.trim() ||
    ogDescription?.trim() ||
    description ||
    DEFAULT_DESCRIPTION
  ).slice(0, 300);

  return {
    // Tab title stays brand-only; page/article names go to OG/Twitter/JSON-LD.
    title: { absolute: DOCUMENT_TAB_TITLE },
    description,
    alternates: canonicalPath ? { canonical: canonicalPath } : undefined,
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      locale: "fa_IR",
      type: type === "article" ? "article" : "website",
      siteName: SITE_NAME,
      url: canonicalUrl,
      images: ogImages,
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime: modifiedTime ?? publishedTime,
            authors,
            tags,
          }
        : {}),
    },
    twitter: {
      card: ogImages?.length ? "summary_large_image" : "summary",
      title: resolvedTwitterTitle,
      description: resolvedTwitterDescription,
      site: TWITTER_HANDLE,
      images: ogImages?.map((image) =>
        typeof image.url === "string" ? image.url : String(image.url),
      ),
    },
  };
}

export function buildArticleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  publishDateIso: string;
  author: string;
  tags?: string[];
  image?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    datePublished: input.publishDateIso,
    dateModified: input.publishDateIso,
    author: {
      "@type": "Person",
      name: input.author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: getWebsiteOrigin(),
    },
    mainEntityOfPage: toAbsoluteUrl(input.path),
    inLanguage: "fa-IR",
    keywords: input.tags?.join(", "),
    ...(input.image ? { image: [toAbsoluteUrl(input.image)] } : {}),
  };
}

export function buildFaqPageJsonLd(
  items: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildOrganizationJsonLd(input?: {
  logoUrl?: string | null;
  sameAs?: string[];
  email?: string | null;
  telephone?: string | null;
  address?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: getWebsiteOrigin(),
    description: DEFAULT_DESCRIPTION,
    inLanguage: "fa-IR",
    ...(input?.logoUrl ? { logo: toAbsoluteUrl(input.logoUrl) } : {}),
    ...(input?.sameAs?.length ? { sameAs: input.sameAs } : {}),
    ...(input?.email ? { email: input.email } : {}),
    ...(input?.telephone ? { telephone: input.telephone } : {}),
    ...(input?.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: input.address,
            addressLocality: "تهران",
            addressCountry: "IR",
          },
        }
      : {}),
  };
}

export function buildWebSiteJsonLd(input?: {
  searchPath?: string;
}) {
  const searchPath = input?.searchPath ?? "/site-search";
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: getWebsiteOrigin(),
    inLanguage: "fa-IR",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${toAbsoluteUrl(searchPath)}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: WebsiteBreadcrumbJsonLdItem[]) {
  const elements = [{ name: "خانه", path: "/" }, ...items];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: toAbsoluteUrl(item.path) } : {}),
    })),
  };
}

/** Collect static marketing paths for sitemap generation. */
export function getWebsiteSitemapEntries(): {
  path: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
}[] {
  return [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/projects", changeFrequency: "monthly", priority: 0.9 },
    { path: "/careers", changeFrequency: "weekly", priority: 0.85 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/news", changeFrequency: "weekly", priority: 0.8 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
    { path: "/consultation", changeFrequency: "monthly", priority: 0.85 },
    { path: "/certificates", changeFrequency: "monthly", priority: 0.6 },
    { path: "/gallery", changeFrequency: "monthly", priority: 0.6 },
    { path: "/downloads", changeFrequency: "monthly", priority: 0.6 },
    { path: "/site-search", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  ];
}

export const websiteRootMetadata = {
  siteName: SITE_NAME,
  documentTabTitle: DOCUMENT_TAB_TITLE,
  defaultDescription: DEFAULT_DESCRIPTION,
} as const;
