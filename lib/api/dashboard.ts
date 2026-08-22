import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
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
  return requireSessionActor(FA.UNAUTHORIZED);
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
