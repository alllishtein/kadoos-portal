import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "@/lib/services/crm-admin/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requireOrganizationsActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  return requireSessionActor(FA.UNAUTHORIZED);
}

export function organizationsErrorResponse(error: unknown): NextResponse {
  if (error instanceof CrmAdminServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN" || error.code === "UNAUTHORIZED"
          ? 403
          : error.code === "CONFLICT"
            ? 409
            : 400;
    return NextResponse.json(
      { error: error.code, message: FA[error.code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[organizations.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
