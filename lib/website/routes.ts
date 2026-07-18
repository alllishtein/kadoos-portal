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
  "/privacy",
  "/terms",
] as const;

export const MARKETING_PREFIXES = [
  "/services/",
  "/projects/",
  "/blog/",
  "/news/",
] as const;

export function isMarketingPath(pathname: string): boolean {
  if ((MARKETING_PATHS as readonly string[]).includes(pathname)) {
    return true;
  }
  return MARKETING_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/** Paths that skip the authenticated-app redirect (middleware). */
export function isWebsitePublicPath(pathname: string): boolean {
  if (isMarketingPath(pathname)) {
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
  return false;
}
