import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
import type { Actor } from "@/lib/services/crm/visibility";
import { TasksServiceError } from "@/lib/services/tasks/errors";

const ERROR_MESSAGES_FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "کار یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. لطفاً دوباره تلاش کنید.",
};

export async function requireTasksApiActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  return requireSessionActor(ERROR_MESSAGES_FA.UNAUTHORIZED);
}

export function tasksErrorResponse(error: unknown): NextResponse {
  if (error instanceof TasksServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN"
          ? 403
          : error.code === "CONFLICT"
            ? 409
            : error.code === "VALIDATION"
              ? 400
              : error.code === "UNAUTHORIZED"
                ? 401
                : 500;
    return NextResponse.json(
      {
        error: error.code,
        message: ERROR_MESSAGES_FA[error.code] ?? ERROR_MESSAGES_FA.INTERNAL,
      },
      { status },
    );
  }
  console.error("[tasks.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: ERROR_MESSAGES_FA.INTERNAL },
    { status: 500 },
  );
}
