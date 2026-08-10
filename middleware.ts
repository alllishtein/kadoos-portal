import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";
import { lookupWebsiteRedirect } from "@/lib/website/middleware-redirects";
import { isWebsitePublicPath } from "@/lib/website/routes";

const { auth } = NextAuth(authConfig);

export default auth(async (req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Public health probe for load balancers (no session required).
  if (pathname === "/api/health") {
    return NextResponse.next();
  }

  // PWA installability assets (must not auth-redirect to /login).
  if (pathname === "/manifest.webmanifest" || pathname === "/sw.js") {
    return NextResponse.next();
  }

  // SEO crawl discovery (must not auth-redirect — Googlebot has no session).
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    return NextResponse.next();
  }

  // Cron endpoints authenticate via CRON_SECRET bearer (ADR-021 / ADR-044).
  if (pathname.startsWith("/api/cron/")) {
    return NextResponse.next();
  }

  const redirectRule = await lookupWebsiteRedirect(pathname, req.nextUrl.origin);
  if (redirectRule && redirectRule.fromPath !== redirectRule.toPath) {
    const target = req.nextUrl.clone();
    target.pathname = redirectRule.toPath;
    target.search = "";
    return NextResponse.redirect(target, redirectRule.statusCode);
  }

  // Do not bounce /login based on the edge JWT alone. Node `auth()` (with DB
  // freshness) decides whether the session is still valid; bouncing here can
  // trap deactivated users in a login↔dashboard redirect loop.
  if (!isLoggedIn && !isWebsitePublicPath(pathname)) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip static images + PWA installability + SEO crawl files.
    "/((?!_next/static|_next/image|favicon.ico|uploads/|manifest\\.webmanifest|sw\\.js|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
