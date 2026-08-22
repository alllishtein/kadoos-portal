import { NextResponse } from "next/server";

import {
  isCurrentPathAllowedBySiteFeatures,
  siteFeatureDisabledResponse,
} from "@/lib/auth/site-feature-gate";
import { getCurrentUser } from "@/lib/auth/session";
import { AnalyticsServiceError } from "@/lib/services/analytics/errors";
import { getErpAnalyticsOverview } from "@/lib/services/analytics/overview";
import { hasAnalyticsReadAccess } from "@/lib/services/analytics/permissions";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
};

/**
 * ERP analytics overview — gated by `analytics.read` (ADR-043).
 * Query: preset=today|7d|30d|custom&from=&to=
 */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "لطفاً دوباره وارد شوید." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await isCurrentPathAllowedBySiteFeatures(user.role))) {
    return siteFeatureDisabledResponse();
  }
  if (!(await hasAnalyticsReadAccess(actor))) {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "دسترسی مجاز نیست." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const overview = await getErpAnalyticsOverview(actor, filters);
    return NextResponse.json({ overview }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof AnalyticsServiceError) {
      const status = error.code === "FORBIDDEN" ? 403 : 400;
      const message =
        error.code === "FORBIDDEN"
          ? "دسترسی مجاز نیست."
          : "فیلترهای تحلیل نامعتبر است.";
      return NextResponse.json(
        { error: error.code, message },
        { status, headers: NO_STORE_HEADERS },
      );
    }
    console.error("[analytics.api]", error);
    return NextResponse.json(
      { error: "INTERNAL", message: "خطای سرور." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
