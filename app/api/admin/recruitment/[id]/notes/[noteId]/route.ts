import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { updateNote } from "@/lib/services/recruitment/review/notes";

type Ctx = { params: Promise<{ id: string; noteId: string }> };

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, noteId } = await context.params;
    const body: unknown = await request.json();
    const submission = await updateNote(authResult.actor, id, noteId, body);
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
