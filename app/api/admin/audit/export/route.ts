import { NextResponse } from "next/server";

import { mapLicenseServiceError } from "@/lib/api/license-error";
import { getCurrentUser } from "@/lib/auth/session";
import { exportAuditEventsCsv } from "@/lib/services/audit/export";
import {
  AuditServiceError,
  canAccessAuditAdmin,
} from "@/lib/services/audit/permissions";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
};

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "لطفاً دوباره وارد شوید." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }
  if (!canAccessAuditAdmin(user.role)) {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "دسترسی مجاز نیست." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const file = await exportAuditEventsCsv(
      { id: user.id, role: user.role },
      filters,
    );
    return new Response(file.stream, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
        ...NO_STORE_HEADERS,
      },
    });
  } catch (error) {
    const licenseResponse = mapLicenseServiceError(error);
    if (licenseResponse) {
      return new NextResponse(licenseResponse.body, {
        status: licenseResponse.status,
        headers: NO_STORE_HEADERS,
      });
    }
    if (error instanceof AuditServiceError) {
      const status = error.code === "FORBIDDEN" ? 403 : 400;
      const message =
        error.code === "FORBIDDEN"
          ? "دسترسی مجاز نیست."
          : error.message === `Export exceeds 10000 rows`
            ? "تعداد ردیف‌های خروجی بیش از حد مجاز است. بازه یا فیلتر را محدود کنید."
            : error.message.includes("Date range")
              ? "بازه خروجی حداکثر ۹۰ روز است."
              : "فیلترهای خروجی نامعتبر است.";
      return NextResponse.json(
        { error: error.code, message },
        { status, headers: NO_STORE_HEADERS },
      );
    }

    console.error("[audit.export.api]", error);
    return NextResponse.json(
      { error: "INTERNAL", message: "خطای سرور." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
