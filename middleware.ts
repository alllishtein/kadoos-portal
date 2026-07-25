import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";
import { isWebsitePublicPath } from "@/lib/website/routes";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Public health probe for load balancers (no session required).
  if (pathname === "/api/health") {
    return NextResponse.next();
  }

  // Do not bounce /login based on the edge JWT alone. Node `auth()` (with DB
  // freshness) decides whether the session is still valid; bouncing here can
  // trap deactivated users in a login↔dashboard redirect loop.
  if (!isLoggedIn && !isWebsitePublicPath(pathname)) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|uploads/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};