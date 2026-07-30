import { NextResponse } from "next/server";

import { websiteErrorResponse } from "@/lib/api/website";
import { collectPublicAnalyticsEvent } from "@/lib/services/website/analytics";
import {
  getRequestClientIp,
  hashWebsiteClientIp,
} from "@/lib/services/website/public-security";

/** Public first-party analytics collect — anonymous, rate-limited. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ipHash = hashWebsiteClientIp(getRequestClientIp(request));
    const userAgent = request.headers.get("user-agent");
    let siteHost: string | null = null;
    try {
      siteHost = new URL(request.url).hostname;
    } catch {
      siteHost = null;
    }

    await collectPublicAnalyticsEvent(body, {
      ipHash,
      userAgent,
      cookieHeader: request.headers.get("cookie"),
      siteHost,
    });
    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
