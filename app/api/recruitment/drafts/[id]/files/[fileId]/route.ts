import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { deleteSubmissionFile } from "@/lib/services/recruitment/files";

type Ctx = { params: Promise<{ id: string; fileId: string }> };

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id, fileId } = await context.params;
    await deleteSubmissionFile(authResult.actor, id, fileId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
