import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import { TicketServiceError } from "@/lib/services/tickets/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  IMMUTABLE: "این درخواست دیگر قابل ویرایش نیست.",
  DRAFT_EXISTS: "یک پیش‌نویس فعال دارید.",
  FILE_LIMIT: "محدودیت حجم یا تعداد فایل رعایت نشده است.",
  FILE_TYPE: "نوع فایل مجاز نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. دوباره تلاش کنید.",
};

export async function requireRecruitmentActor(): Promise<
  | { ok: true; actor: Actor & { name?: string | null; mobile: string } }
  | { ok: false; response: NextResponse }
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
  const live = await loadActiveSessionUser(session.user.id);
  if (!live) {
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
    actor: {
      id: live.id,
      role: live.role,
      appRoleId: live.appRoleId,
      name: session.user.name,
      mobile: session.user.mobile,
    },
  };
}

export function recruitmentErrorResponse(error: unknown): NextResponse {
  if (
    error instanceof RecruitmentServiceError ||
    error instanceof TicketServiceError
  ) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN" || error.code === "UNAUTHORIZED"
          ? 403
          : error.code === "IMMUTABLE"
            ? 409
            : 400;
    return NextResponse.json(
      { error: error.code, message: FA[error.code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[recruitment.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
