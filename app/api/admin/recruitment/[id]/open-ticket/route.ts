import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { openTicketFromSubmission } from "@/lib/services/recruitment/handoff";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const ticket = await openTicketFromSubmission(authResult.actor, id);
    return NextResponse.json({ ticket });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
