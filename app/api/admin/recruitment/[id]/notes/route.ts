import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { RecruitmentReviewError } from "@/lib/services/recruitment/review/errors";
import { addNote } from "@/lib/services/recruitment/review/notes";
import { getSubmissionAdmin } from "@/lib/services/recruitment/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const submission = await getSubmissionAdmin(authResult.actor, id);
    return NextResponse.json({ notes: submission.reviewNotes });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const submission = await addNote(authResult.actor, id, body);
    return NextResponse.json({ submission }, { status: 201 });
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
