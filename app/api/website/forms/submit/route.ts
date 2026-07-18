import { NextResponse } from "next/server";

import { websiteErrorResponse } from "@/lib/api/website";
import { submitPublicWebsiteForm } from "@/lib/services/website/intake";
import {
  getRequestClientIp,
  hashWebsiteClientIp,
} from "@/lib/services/website/public-security";

/**
 * Public form intake — anonymous.
 * Creates WebsiteFormSubmission + ERP Ticket for CONTACT/INQUIRY via existing services.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const ipHash = hashWebsiteClientIp(getRequestClientIp(request));
    const result = await submitPublicWebsiteForm({
      formSlug: String(body.formSlug ?? ""),
      locale: typeof body.locale === "string" ? body.locale : "fa",
      payload:
        body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)
          ? (body.payload as Record<string, unknown>)
          : {},
      ipHash,
      userAgent: request.headers.get("user-agent"),
      sessionHash:
        typeof body.sessionHash === "string" ? body.sessionHash : null,
    });
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
