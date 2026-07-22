import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import type { Actor } from "@/lib/services/crm/visibility";
import { UserAdminServiceError } from "@/lib/services/user-admin/errors";
import { hasUserAdminAccess } from "@/lib/services/user-admin/permissions";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requireUsersActor(): Promise<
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

  const actor: Actor = {
    id: live.id,
    role: live.role,
    appRoleId: live.appRoleId,
  };

  if (!(await hasUserAdminAccess(actor))) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "FORBIDDEN", message: FA.FORBIDDEN },
        { status: 403 },
      ),
    };
  }

  return { ok: true, actor };
}

export function usersErrorResponse(error: unknown): NextResponse {
  if (error instanceof UserAdminServiceError) {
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
  console.error("[users.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
