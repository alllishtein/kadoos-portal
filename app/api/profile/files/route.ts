import { NextResponse } from "next/server";

import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import {
  deleteSelfProfileFile,
  uploadSelfProfileFile,
} from "@/lib/services/profile";

export async function POST(request: Request) {
  try {
    const actor = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = formData.get("kind");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل نامعتبر است." },
        { status: 400 },
      );
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const profile = await uploadSelfProfileFile(actor, {
      kind: typeof kind === "string" ? kind : "",
      bytes,
      mimeType: file.type,
      fileName: file.name,
    });
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const actor = await requireAuth();
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get("id");
    if (!fileId) {
      return NextResponse.json(
        { error: "VALIDATION", message: "شناسه فایل لازم است." },
        { status: 400 },
      );
    }
    const profile = await deleteSelfProfileFile(actor, fileId);
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}
