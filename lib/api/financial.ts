import { NextResponse } from "next/server";

import { mapLicenseServiceError } from "@/lib/api/license-error";

import { auth } from "@/auth";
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
  return {
    ok: true,
    actor: { id: session.user.id, role: session.user.role },
  };
}

export function financeErrorResponse(error: unknown): NextResponse {
  const licenseResponse = mapLicenseServiceError(error);
  if (licenseResponse) return licenseResponse;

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
