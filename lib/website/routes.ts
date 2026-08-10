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

/** Paths that skip the authenticated-app redirect (middleware). */
export function isWebsitePublicPath(pathname: string): boolean {
  if (isMarketingPath(pathname)) {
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
