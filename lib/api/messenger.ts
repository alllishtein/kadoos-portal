import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
import type { Actor } from "@/lib/services/crm/visibility";
import { MessengerServiceError } from "@/lib/services/messenger/errors";

const ERROR_MESSAGES_FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "اتاق گفتگو یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  DEPARTMENT_NOT_FOUND: "دپارتمان یافت نشد.",
  ROOM_INACTIVE: "اتاق گفتگو غیرفعال است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. لطفاً دوباره تلاش کنید.",
};

export async function requireApiActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  return requireSessionActor(ERROR_MESSAGES_FA.UNAUTHORIZED);
}

export function messengerErrorResponse(error: unknown): NextResponse {
  if (error instanceof MessengerServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN"
          ? 403
          : error.code === "CONFLICT"
            ? 409
          : error.code === "VALIDATION" ||
              error.code === "DEPARTMENT_NOT_FOUND" ||
              error.code === "ROOM_INACTIVE"
            ? 400
            : 500;
    return NextResponse.json(
      {
        error: error.code,
        message: ERROR_MESSAGES_FA[error.code] ?? ERROR_MESSAGES_FA.INTERNAL,
      },
      { status },
    );
  }
  console.error("[messenger.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: ERROR_MESSAGES_FA.INTERNAL },
    { status: 500 },
  );
}
