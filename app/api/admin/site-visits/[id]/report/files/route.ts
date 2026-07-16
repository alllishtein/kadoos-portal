import { NextResponse } from "next/server";

import {
  operationsErrorResponse,
  requireOperationsActor,
} from "@/lib/api/operations";
import { uploadSiteVisitFile } from "@/lib/services/operations/site-visits/files";
import { getSiteVisit } from "@/lib/services/operations/site-visits/visits";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const siteVisit = await getSiteVisit(authResult.actor, id);
    return NextResponse.json({
      files: siteVisit.report?.attachments ?? [],
    });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireOperationsActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل الزامی است." },
        { status: 400 },
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const siteVisit = await uploadSiteVisitFile(authResult.actor, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return NextResponse.json({ siteVisit }, { status: 201 });
  } catch (error) {
    return operationsErrorResponse(error);
  }
}
