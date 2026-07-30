import { NextResponse } from "next/server";
import { z } from "zod";

import { websiteErrorResponse } from "@/lib/api/website";
import { buildConsentSetCookieHeaders } from "@/lib/services/website/analytics-consent";
import { WebsiteServiceError } from "@/lib/services/website/errors";
import {
  getRequestClientIp,
  hashWebsiteClientIp,
  assertAnalyticsRateLimit,
} from "@/lib/services/website/public-security";

const bodySchema = z.object({
  granted: z.boolean(),
});

/**
 * Minimal consent endpoint (ADR-043). Sets/clears consent + visitor cookies.
 * Full CMP UI is out of scope — Step 3 may call this from a banner.
 */
export async function POST(request: Request) {
  try {
    const ipHash = hashWebsiteClientIp(getRequestClientIp(request));
    await assertAnalyticsRateLimit(ipHash);

    const raw = await request.json();
    const parsed = bodySchema.safeParse(raw);
    if (!parsed.success) {
      throw new WebsiteServiceError("Invalid input", "VALIDATION");
    }

    const headers = new Headers();
    for (const cookie of buildConsentSetCookieHeaders(parsed.data.granted)) {
      headers.append("Set-Cookie", cookie);
    }
    headers.set("Cache-Control", "private, no-store");

    return NextResponse.json(
      { ok: true, granted: parsed.data.granted },
      { status: 200, headers },
    );
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
