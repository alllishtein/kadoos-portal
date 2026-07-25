import { NextResponse } from "next/server";

import { mapLicenseServiceError } from "@/lib/api/license-error";
import { getCurrentUser } from "@/lib/auth/session";
import {
  SearchServiceError,
} from "@/lib/services/search/dto";
import { globalSearch } from "@/lib/services/search/service";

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

  try {
    const filters = Object.fromEntries(
      new URL(request.url).searchParams.entries(),
    );
    const result = await globalSearch(
      { id: user.id, role: user.role },
      filters,
    );
    return NextResponse.json(result, { headers: NO_STORE_HEADERS });
  } catch (error) {
    const licenseResponse = mapLicenseServiceError(error);
    if (licenseResponse) {
      return new NextResponse(licenseResponse.body, {
        status: licenseResponse.status,
        headers: NO_STORE_HEADERS,
      });
    }
    if (error instanceof SearchServiceError) {
      const status = error.code === "FORBIDDEN" ? 403 : 400;
      const message =
        error.code === "FORBIDDEN"
          ? "دسترسی مجاز نیست."
          : "پارامترهای جستجو نامعتبر است.";
      return NextResponse.json(
        { error: error.code, message },
        { status, headers: NO_STORE_HEADERS },
      );
    }

    console.error("[search.api]", error);
    return NextResponse.json(
      { error: "INTERNAL", message: "خطای سرور." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
