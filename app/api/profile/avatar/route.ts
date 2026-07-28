import { NextResponse } from "next/server";

import { profileErrorResponse } from "@/lib/api/profile";
import { requireAuth } from "@/lib/auth/session";
import {
  deleteSelfAvatar,
  uploadSelfAvatar,
} from "@/lib/services/profile";

export async function POST(request: Request) {
  try {
    const actor = await requireAuth();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل نامعتبر است." },
        { status: 400 },
      );
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const profile = await uploadSelfAvatar(actor, {
      bytes,
      mimeType: file.type,
      fileName: file.name,
    });
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}

export async function DELETE() {
  try {
    const actor = await requireAuth();
    const profile = await deleteSelfAvatar(actor);
    return NextResponse.json({ profile });
  } catch (error) {
    return profileErrorResponse(error);
  }
}
