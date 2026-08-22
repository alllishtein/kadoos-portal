import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
import type { Actor } from "@/lib/services/crm/visibility";
import { NotificationServiceError } from "@/lib/services/notifications/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  CONFLICT: "وضعیت تحویل تغییر کرده است؛ صفحه را تازه‌سازی کنید.",
  VALIDATION: "اطلاعات نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requireNotificationsActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  return requireSessionActor(FA.UNAUTHORIZED);
}

export function notificationsErrorResponse(error: unknown): NextResponse {
  if (error instanceof NotificationServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "CONFLICT"
          ? 409
        : error.code === "FORBIDDEN" || error.code === "UNAUTHORIZED"
          ? 403
          : 400;
    return NextResponse.json(
      { error: error.code, message: FA[error.code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[notifications.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
