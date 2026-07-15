import { NextResponse } from "next/server";

import { OtpServiceError, requestOtp } from "@/lib/auth/otp";
import { otpRequestSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const parsed = otpRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  try {
    const { expiresAt } = await requestOtp(parsed.data.mobile);
    return NextResponse.json({
      ok: true,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof OtpServiceError) {
      const status =
        error.code === "RATE_LIMITED"
          ? 429
          : error.code === "INVALID_MOBILE"
            ? 400
            : 400;
      return NextResponse.json(
        { ok: false, error: error.code },
        { status },
      );
    }
    console.error("[otp/request]", error);
    return NextResponse.json(
      { ok: false, error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }
}
