import { NextResponse } from "next/server";
import { CooperationSubmissionFileType } from "@prisma/client";

import {
  recruitmentErrorResponse,
  requireRecruitmentActor,
} from "@/lib/api/recruitment";
import { uploadSubmissionFile } from "@/lib/services/recruitment/files";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireRecruitmentActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const form = await request.formData();
    const typeRaw = String(form.get("type") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل الزامی است." },
        { status: 400 },
      );
    }
    if (
      typeRaw !== CooperationSubmissionFileType.RESUME &&
      typeRaw !== CooperationSubmissionFileType.CERTIFICATE
    ) {
      return NextResponse.json(
        { error: "VALIDATION", message: "نوع فایل نامعتبر است." },
        { status: 400 },
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const record = await uploadSubmissionFile(authResult.actor, id, {
      type: typeRaw,
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return NextResponse.json({ file: record }, { status: 201 });
  } catch (error) {
    return recruitmentErrorResponse(error);
  }
}
