import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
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
  const gated = await requireSessionActor(FA.UNAUTHORIZED);
  if (!gated.ok) return gated;

  const actor: Actor = {
    id: gated.actor.id,
    role: gated.actor.role,
    appRoleId: gated.actor.appRoleId,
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
