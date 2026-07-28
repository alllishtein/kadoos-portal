import { NextResponse } from "next/server";

import { ProfileServiceError } from "@/lib/services/profile/errors";
import { UnauthorizedError } from "@/lib/auth/session";

export function profileErrorResponse(error: unknown): NextResponse {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "ورود لازم است." },
      { status: 401 },
    );
  }
  if (error instanceof ProfileServiceError) {
    const status =
      error.code === "UNAUTHORIZED"
        ? 401
        : error.code === "FORBIDDEN"
          ? 403
          : error.code === "NOT_FOUND"
            ? 404
            : error.code === "CONFLICT"
              ? 409
              : 400;
    return NextResponse.json(
      { error: error.code, message: error.message },
      { status },
    );
  }
  console.error("[profile]", error);
  return NextResponse.json(
    { error: "INTERNAL_ERROR", message: "خطای سرور." },
    { status: 500 },
  );
}
