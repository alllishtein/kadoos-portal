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
    await collectPublicAnalyticsEvent(body, ipHash);
    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
