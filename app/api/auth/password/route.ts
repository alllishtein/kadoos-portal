import { NextResponse } from "next/server";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import {
  authenticateWithPassword,
  PasswordAuthError,
} from "@/lib/auth/password-login";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

/**
 * Password login endpoint — validates credentials then issues Auth.js session.
 * Returns structured error codes for the login form (ADR-040).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const mobile =
    typeof body === "object" &&
    body &&
    "mobile" in body &&
    typeof (body as { mobile: unknown }).mobile === "string"
      ? (body as { mobile: string }).mobile
      : "";
  const password =
    typeof body === "object" &&
    body &&
    "password" in body &&
    typeof (body as { password: unknown }).password === "string"
      ? (body as { password: string }).password
      : "";
  const callbackUrl =
    typeof body === "object" &&
    body &&
    "callbackUrl" in body &&
    typeof (body as { callbackUrl: unknown }).callbackUrl === "string"
      ? safeCallbackUrl((body as { callbackUrl: string }).callbackUrl)
      : "/dashboard";

  try {
    await authenticateWithPassword(mobile, password);
  } catch (error) {
    if (error instanceof PasswordAuthError) {
      const status =
        error.code === "RATE_LIMITED"
          ? 429
          : error.code === "USER_INACTIVE"
            ? 403
            : 401;
      return NextResponse.json({ ok: false, error: error.code }, { status });
    }
    console.error("[auth.password]", error);
    return NextResponse.json(
      { ok: false, error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }

  try {
    await signIn("credentials", {
      mobile,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { ok: false, error: "AUTH_FAILED" },
        { status: 401 },
      );
    }
    throw error;
  }

  return NextResponse.json({ ok: true, callbackUrl });
}
