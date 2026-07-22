import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { loadActiveSessionUser } from "@/lib/auth/active-user";
import type { Actor } from "@/lib/services/crm/visibility";
import { CrmAdminServiceError } from "@/lib/services/crm-admin/errors";
import { FinancialServiceError } from "@/lib/services/financial/errors";
import { OperationsServiceError } from "@/lib/services/operations/errors";
import { PayrollServiceError } from "@/lib/services/payroll/errors";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { TicketServiceError } from "@/lib/services/tickets/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requireDashboardActor(): Promise<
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
  return {
    ok: true,
    actor: { id: live.id, role: live.role, appRoleId: live.appRoleId },
  };
}

function codeFromError(error: unknown): string | null {
  if (
    error instanceof TicketServiceError ||
    error instanceof CrmAdminServiceError ||
    error instanceof FinancialServiceError ||
    error instanceof OperationsServiceError ||
    error instanceof PayrollServiceError ||
    error instanceof RecruitmentReviewError
  ) {
    return error.code;
  }
  return null;
}

export function dashboardErrorResponse(error: unknown): NextResponse {
  const code = codeFromError(error);
  if (code) {
    const status =
      code === "NOT_FOUND"
        ? 404
        : code === "FORBIDDEN" || code === "UNAUTHORIZED"
          ? 403
          : 400;
    return NextResponse.json(
      { error: code, message: FA[code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[dashboard.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
