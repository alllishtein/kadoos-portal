import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import type { Actor } from "@/lib/services/crm/visibility";
import { TicketServiceError } from "@/lib/services/tickets/tickets";

const ERROR_MESSAGES_FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "تیکت یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  DEPARTMENT_NOT_FOUND: "دپارتمان یافت نشد.",
  INVALID_ASSIGNEE: "کاربر انتخاب‌شده اپراتور این دپارتمان نیست.",
  LIFECYCLE: "تغییر وضعیت مجاز نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. لطفاً دوباره تلاش کنید.",
};

export async function requireApiActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "UNAUTHORIZED", message: ERROR_MESSAGES_FA.UNAUTHORIZED },
        { status: 401 },
      ),
    };
  }
  const live = await loadActiveSessionUser(session.user.id);
  if (!live) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "UNAUTHORIZED", message: ERROR_MESSAGES_FA.UNAUTHORIZED },
        { status: 401 },
      ),
    };
  }
  return {
    ok: true,
    actor: { id: live.id, role: live.role, appRoleId: live.appRoleId },
  };
}

export function ticketErrorResponse(error: unknown): NextResponse {
  if (error instanceof TicketServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN"
          ? 403
          : error.code === "VALIDATION" ||
              error.code === "LIFECYCLE" ||
              error.code === "INVALID_ASSIGNEE" ||
              error.code === "DEPARTMENT_NOT_FOUND"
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
  console.error("[tickets.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: ERROR_MESSAGES_FA.INTERNAL },
    { status: 500 },
  );
}
