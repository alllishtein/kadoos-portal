import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { getSubmissionAdmin } from "@/lib/services/recruitment/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const submission = await getSubmissionAdmin(authResult.actor, id);
    return NextResponse.json({ submission });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
