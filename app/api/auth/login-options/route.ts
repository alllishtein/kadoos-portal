import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { assertIranMobile } from "@/lib/utils/mobile";

/**
 * Public probe: which login methods are available for a mobile.
 * Never reveals whether the user exists — unknown / inactive / no password
 * all return passwordAvailable=false. OTP is always offered by the UI.
 */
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

  const mobileRaw =
    typeof body === "object" &&
    body &&
    "mobile" in body &&
    typeof (body as { mobile: unknown }).mobile === "string"
      ? (body as { mobile: string }).mobile
      : "";

  let mobile: string;
  try {
    mobile = assertIranMobile(mobileRaw);
  } catch {
    return NextResponse.json(
      { ok: false, error: "INVALID_MOBILE" },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { mobile },
    select: {
      isActive: true,
      passwordLoginEnabled: true,
      passwordHash: true,
    },
  });

  const passwordAvailable = Boolean(
    user?.isActive && user.passwordLoginEnabled && user.passwordHash,
  );

  return NextResponse.json({
    ok: true,
    mobile,
    passwordAvailable,
  });
}
