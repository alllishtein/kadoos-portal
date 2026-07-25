import { AuthError } from "next-auth";
import { NextResponse } from "next/server";

import { signIn } from "@/auth";
import { OtpServiceError, verifyOtpAndEnsureUser } from "@/lib/auth/otp";
import { resolvePostLoginRedirect } from "@/lib/navigation/resolve-app-landing";
import { getLicenseSnapshot } from "@/lib/services/licensing";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";
import { otpVerifySchema } from "@/lib/validations/auth";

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

  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  try {
    const { challengeId, user } = await verifyOtpAndEnsureUser(
      parsed.data.mobile,
      parsed.data.code,
    );

    await signIn("credentials", {
      mobile: user.mobile,
      otpChallengeId: challengeId,
      redirect: false,
    });

    const snapshot = await getLicenseSnapshot();
    const redirectTo = safeCallbackUrl(
      resolvePostLoginRedirect(parsed.data.callbackUrl, {
        id: user.id,
        role: user.role,
      }, snapshot),
    );

    return NextResponse.json({
      ok: true,
      redirectTo,
      user: {
        id: user.id,
        mobile: user.mobile,
        role: user.role,
        name: user.name,
      },
    });
  } catch (error) {
    if (error instanceof OtpServiceError) {
      const status =
        error.code === "USER_INACTIVE"
          ? 403
          : error.code === "OTP_EXPIRED" ||
              error.code === "OTP_MAX_ATTEMPTS" ||
              error.code === "OTP_INVALID"
            ? 401
            : 400;
      return NextResponse.json(
        { ok: false, error: error.code },
        { status },
      );
    }

    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, error: "AUTH_FAILED" },
        { status: 401 },
      );
    }

    console.error("[otp/verify]", error);
    return NextResponse.json(
      { ok: false, error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }
}
