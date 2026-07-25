import { NextResponse } from "next/server";

import { LicenseServiceError } from "@/lib/services/licensing";

const FA_MODULE_LOCKED = "این ماژول در مجوز فعلی فعال نیست.";

export function mapLicenseServiceError(error: unknown): NextResponse | null {
  if (!(error instanceof LicenseServiceError)) return null;
  if (error.code === "MODULE_LOCKED") {
    return NextResponse.json(
      {
        error: "MODULE_LOCKED",
        message: FA_MODULE_LOCKED,
        module: error.module,
      },
      { status: 403 },
    );
  }
  if (error.code === "VALIDATION") {
    return NextResponse.json(
      { error: "VALIDATION", message: error.message },
      { status: 400 },
    );
  }
  if (error.code === "FORBIDDEN") {
    return NextResponse.json(
      { error: "FORBIDDEN", message: "دسترسی مجاز نیست." },
      { status: 403 },
    );
  }
  return null;
}
