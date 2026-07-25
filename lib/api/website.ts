import { NextResponse } from "next/server";

import { mapLicenseServiceError } from "@/lib/api/license-error";

import { auth } from "@/auth";
import type { Actor } from "@/lib/services/crm/visibility";
import { WebsiteServiceError } from "@/lib/services/website/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تداخل داده (مثلاً اسلاگ تکراری).",
  INVALID_STATE: "وضعیت نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  RATE_LIMITED: "تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.",
  INTERNAL: "خطای سرور.",
};

export async function requireWebsiteActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "UNAUTHORIZED", message: FA.UNAUTHORIZED },
        { status: 401 },
      ),
    };
  }
  return {
    ok: true,
    actor: { id: session.user.id, role: session.user.role },
  };
}

export function websiteErrorResponse(error: unknown): NextResponse {
  const licenseResponse = mapLicenseServiceError(error);
  if (licenseResponse) return licenseResponse;

  if (error instanceof WebsiteServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN"
          ? 403
          : error.code === "CONFLICT"
            ? 409
            : error.code === "RATE_LIMITED"
              ? 429
              : 400;
    return NextResponse.json(
      { error: error.code, message: FA[error.code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[website.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
