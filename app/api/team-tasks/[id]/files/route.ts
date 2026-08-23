import { NextResponse } from "next/server";

import {
  requireTeamTasksApiActor,
  teamTasksErrorResponse,
} from "@/lib/api/team-tasks";
import { uploadTeamTaskFile } from "@/lib/services/team-tasks/files";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Ctx) {
  const authResult = await requireTeamTasksApiActor();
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
    const task = await uploadTeamTaskFile(authResult.actor, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return NextResponse.json(
      { task },
      { status: 201, headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return teamTasksErrorResponse(error);
  }
}
