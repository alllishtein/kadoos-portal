import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { submitDraft } from "@/lib/services/recruitment/submit";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const result = await submitDraft(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
