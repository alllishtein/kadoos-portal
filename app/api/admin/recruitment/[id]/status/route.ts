import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { changeSubmissionStatus } from "@/lib/services/recruitment/review/status";

type Ctx = { params: Promise<{ id: string }> };

function reviewError(error: unknown): NextResponse {
  if (error instanceof RecruitmentReviewError) {
    const status =
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "FORBIDDEN" || error.code === "UNAUTHORIZED"
          ? 403
          : error.code === "ARCHIVED" || error.code === "LIFECYCLE"
            ? 409
            : 400;
    const messages: Record<string, string> = {
      FORBIDDEN: "دسترسی مجاز نیست.",
      NOT_FOUND: "یافت نشد.",
      VALIDATION: "اطلاعات نامعتبر است.",
      LIFECYCLE: "تغییر وضعیت مجاز نیست.",
      ARCHIVED: "این درخواست بایگانی شده و فقط خواندنی است.",
    };
    return NextResponse.json(
      { error: error.code, message: messages[error.code] ?? "خطا" },
      { status },
    );
  }
  return recruitmentErrorResponse(error);
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const submission = await changeSubmissionStatus(authResult.actor, id, body);
    return NextResponse.json({ submission });
  } catch (error) {
    return reviewError(error);
  }
}
