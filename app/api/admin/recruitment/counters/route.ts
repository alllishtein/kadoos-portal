import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";

export async function GET() {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const counters = await getRecruitmentCounters(authResult.actor);
    return NextResponse.json({ counters });
  } catch (error) {
    if (error instanceof RecruitmentReviewError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 403 },
      );
    }
    return recruitmentErrorResponse(error);
  }
}
