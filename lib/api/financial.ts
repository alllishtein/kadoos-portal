import { NextResponse } from "next/server";

import { requireSessionActor } from "@/lib/api/session-actor";
import type { Actor } from "@/lib/services/crm/visibility";
import { FinancialServiceError } from "@/lib/services/financial/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  VOIDED: "این تراکنش ابطال شده و قابل تغییر نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requireFinanceActor(): Promise<
  { ok: true; actor: Actor } | { ok: false; response: NextResponse }
> {
  return requireSessionActor(FA.UNAUTHORIZED);
}

export function financeErrorResponse(error: unknown): NextResponse {
  if (error instanceof FinancialServiceError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN" || error.code === "UNAUTHORIZED"
          ? 403
          : error.code === "VOIDED"
            ? 409
            : 400;
    return NextResponse.json(
      { error: error.code, message: FA[error.code] ?? FA.INTERNAL },
      { status },
    );
  }
  console.error("[financial.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
