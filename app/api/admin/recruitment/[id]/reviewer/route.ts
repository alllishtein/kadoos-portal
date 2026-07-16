import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { assignReviewer } from "@/lib/services/recruitment/review/reviewer";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const submission = await assignReviewer(authResult.actor, id, body);
    return NextResponse.json({ submission });
  } catch (error) {
    if (error instanceof RecruitmentReviewError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: error.code === "FORBIDDEN" ? 403 : 400 },
      );
    }
    return recruitmentErrorResponse(error);
  }
}
