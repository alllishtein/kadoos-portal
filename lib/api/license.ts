import { NextResponse } from "next/server";

import { auth } from "@/auth";
import type { Actor } from "@/lib/services/crm/visibility";
import { LicenseServiceError } from "@/lib/services/licensing/errors";
import { canApplyLicense } from "@/lib/services/licensing/permissions";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  VALIDATION: "کلید مجوز نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
};

const VALIDATION_MESSAGES: Record<string, string> = {
  "License key is required": "کلید مجوز الزامی است.",
  "Invalid license format": "قالب کلید مجوز نامعتبر است.",
  "Invalid license payload JSON": "محتوای کلید مجوز نامعتبر است.",
  "Invalid license payload": "اطلاعات کلید مجوز نامعتبر است.",
  "Invalid signature": "امضای کلید مجوز نامعتبر است.",
  "License expired": "مجوز منقضی شده است.",
  "Unknown license key id": "شناسه کلید مجوز ناشناخته است.",
  "Too many license apply attempts": FA.RATE_LIMITED,
  "License apply cooldown active": FA.RATE_LIMITED,
};

export async function requireLicenseActor(): Promise<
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
  if (!canApplyLicense(session.user.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "FORBIDDEN", message: FA.FORBIDDEN },
        { status: 403 },
      ),
    };
  }
  return {
    ok: true,
    actor: { id: session.user.id, role: session.user.role },
  };
}

export function licenseErrorResponse(error: unknown): NextResponse {
  if (error instanceof LicenseServiceError) {
    let message = FA.VALIDATION;
    if (error.code === "VALIDATION") {
      message =
        VALIDATION_MESSAGES[error.message] ??
        (error.message.startsWith('Unknown keyId "')
          ? "شناسه کلید مجوز ناشناخته است."
          : error.message === "No license public key configured"
            ? "کلید عمومی مجوز در سرور پیکربندی نشده است."
            : FA.VALIDATION);
    } else if (error.code === "FORBIDDEN") {
      message = FA.FORBIDDEN;
    } else {
      message = FA.INTERNAL;
    }
    const status = error.code === "FORBIDDEN" ? 403 : 400;
    const errorCode =
      error.message.includes("Too many") ||
      error.message.includes("cooldown")
        ? "RATE_LIMITED"
        : error.code;
    return NextResponse.json({ error: errorCode, message }, { status });
  }

  console.error("[license.api]", error instanceof Error ? error.message : error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
