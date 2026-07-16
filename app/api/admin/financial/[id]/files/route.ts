import { NextResponse } from "next/server";

import { financeErrorResponse, requireFinanceActor } from "@/lib/api/financial";
import { uploadTransactionFile } from "@/lib/services/financial/files";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireFinanceActor();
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
    const transaction = await uploadTransactionFile(authResult.actor, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    return financeErrorResponse(error);
  }
}
