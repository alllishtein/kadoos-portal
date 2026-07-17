import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { getProfileActivity } from "@/lib/services/audit/activity";
import { AuditServiceError } from "@/lib/services/audit/permissions";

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
    const feed = await getProfileActivity(
      { id: user.id, role: user.role },
      filters,
    );
    return NextResponse.json(feed, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof AuditServiceError) {
      const status = error.code === "FORBIDDEN" ? 403 : 400;
      const message =
        error.code === "FORBIDDEN"
          ? "دسترسی مجاز نیست."
          : "فیلترهای فعالیت نامعتبر است.";
      return NextResponse.json(
        { error: error.code, message },
        { status, headers: NO_STORE_HEADERS },
      );
    }

    console.error("[profile.activity.api]", error);
    return NextResponse.json(
      { error: "INTERNAL", message: "خطای سرور." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
