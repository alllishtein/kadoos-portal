import { NextResponse } from "next/server";

import { mapLicenseServiceError } from "@/lib/api/license-error";

import { auth } from "@/auth";
import type { Actor } from "@/lib/services/crm/visibility";
import { PayrollServiceError } from "@/lib/services/payroll/errors";

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — رکورد تکراری یا وضعیت غیرمجاز.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

export async function requirePayrollActor(): Promise<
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

export function payrollErrorResponse(error: unknown): NextResponse {
  const licenseResponse = mapLicenseServiceError(error);
  if (licenseResponse) return licenseResponse;

  if (error instanceof PayrollServiceError) {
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
  console.error("[payroll.api]", error);
  return NextResponse.json(
    { error: "INTERNAL", message: FA.INTERNAL },
    { status: 500 },
  );
}
