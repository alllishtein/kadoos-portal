/**
 * Public marketing + auth entry paths.
 * Used by middleware (auth gate only) — keep free of Node-only imports.
 */

export const MARKETING_PATHS = [
  "/",
  "/about",
  "/services",
  "/projects",
  "/careers",
  "/blog",
  "/news",
  "/faq",
  "/contact",
  "/certificates",
  "/gallery",
  "/downloads",
  "/site-search",
  "/favorites",
  "/consultation",
  "/privacy",
  "/terms",
] as const;

export const MARKETING_PREFIXES = [
  "/services/",
  "/projects/",
  "/blog/",
  "/news/",
  "/lp/",
  "/newsletter/",
  "/forms/",
] as const;

export function isMarketingPath(pathname: string): boolean {
  if ((MARKETING_PATHS as readonly string[]).includes(pathname)) {
    return true;
  }
  return MARKETING_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/** Installability-only PWA assets under `public/` (must stay anonymous). */
export function isPwaPublicAssetPath(pathname: string): boolean {
  return pathname === "/manifest.webmanifest" || pathname === "/sw.js";
}

/** Crawl discovery files from Next.js conventions (must stay anonymous). */
export function isSeoCrawlAssetPath(pathname: string): boolean {
  return pathname === "/robots.txt" || pathname === "/sitemap.xml";
}

/**
 * Top-level segments owned by the authenticated app, auth flows, APIs, route
 * prefixes, or `public/` folders. A CMS custom page (`/{slug}`) may never use
 * one of these — keep in sync when adding a new top-level route or folder.
 */
export const RESERVED_PAGE_SLUGS = [
  "admin",
  "dashboard",
  "messenger",
  "notifications",
  "payroll",
  "profile",
  "search",
  "tasks",
  "tickets",
  "login",
  "logout",
  "cooperate",
  "api",
  "lp",
  "newsletter",
  "forms",
  "uploads",
  "icons",
  "og",
  "brand",
  "home",
] as const;

const CUSTOM_PAGE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isReservedPageSlug(slug: string): boolean {
  if ((RESERVED_PAGE_SLUGS as readonly string[]).includes(slug)) {
    return true;
  }
  // Built-in marketing single-segment routes already have dedicated pages.
  return (MARKETING_PATHS as readonly string[]).includes(`/${slug}`);
}

/** `/{slug}` for a CMS custom page — single segment, not reserved. */
export function isCustomPagePath(pathname: string): boolean {
  const slug = pathname.startsWith("/") ? pathname.slice(1) : pathname;
  if (!slug || slug.includes("/")) return false;
  if (!CUSTOM_PAGE_SLUG_RE.test(slug)) return false;
  return !isReservedPageSlug(slug);
}

/** Paths that skip the authenticated-app redirect (middleware). */
export function isWebsitePublicPath(pathname: string): boolean {
  if (isMarketingPath(pathname)) {
    return true;
  }
  if (isCustomPagePath(pathname)) {
    return true;
  }
  if (isPwaPublicAssetPath(pathname)) {
    return true;
  }
  if (isSeoCrawlAssetPath(pathname)) {
    return true;
  }
  if (pathname === "/login") {
    return true;
  }
  if (pathname.startsWith("/cooperate")) {
    return true;
  }
  if (pathname.startsWith("/api/auth")) {
    return true;
  }
  // Public Website CMS media + intake APIs (anonymous)
  if (pathname.startsWith("/api/website/")) {
    return true;
  }
  if (pathname === "/api/health") {
    return true;
  }
  if (pathname === "/consultation") {
    return true;
  }
  if (pathname.startsWith("/lp/")) {
    return true;
  }
  if (
    pathname === "/newsletter/confirm" ||
    pathname === "/newsletter/unsubscribe" ||
    pathname.startsWith("/newsletter/")
  ) {
    return true;
  }
  return false;
}
