import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import {
  cancelInterview,
  updateInterview,
} from "@/lib/services/recruitment/review/interviews";

type Ctx = { params: Promise<{ id: string; interviewId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, interviewId } = await context.params;
    const body: unknown = await request.json();
    const submission = await updateInterview(
      authResult.actor,
      id,
      interviewId,
      body,
    );
    return NextResponse.json({ submission });
  } catch (error) {
    if (error instanceof RecruitmentReviewError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 400 },
      );
    }
    return recruitmentErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, interviewId } = await context.params;
    const submission = await cancelInterview(authResult.actor, id, interviewId);
    return NextResponse.json({ submission });
  } catch (error) {
    if (error instanceof RecruitmentReviewError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 400 },
      );
    }
    return recruitmentErrorResponse(error);
  }
}
