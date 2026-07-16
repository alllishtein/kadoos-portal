import { NextResponse } from "next/server";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { getOwnedDraft, saveDraft } from "@/lib/services/recruitment/drafts";
import { draftPatchSchema } from "@/lib/validations/recruitment";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const draft = await getOwnedDraft(authResult.actor, id);
    return NextResponse.json({ draft });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = draftPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION", message: "اطلاعات واردشده نامعتبر است." },
        { status: 400 },
      );
    }
    const draft = await saveDraft(authResult.actor, id, parsed.data);
    return NextResponse.json({ draft });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
