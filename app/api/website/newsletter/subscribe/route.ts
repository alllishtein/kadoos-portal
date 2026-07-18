import { NextResponse } from "next/server";

import { websiteErrorResponse } from "@/lib/api/website";
import { subscribeWebsiteNewsletter } from "@/lib/services/website/newsletter";
import {
  getRequestClientIp,
  hashWebsiteClientIp,
} from "@/lib/services/website/public-security";

/** Public newsletter subscribe — anonymous. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ipHash = hashWebsiteClientIp(getRequestClientIp(request));
    const result = await subscribeWebsiteNewsletter(body, ipHash);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
