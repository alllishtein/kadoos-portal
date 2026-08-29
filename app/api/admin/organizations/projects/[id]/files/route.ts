import { NextResponse } from "next/server";

import {
  organizationsErrorResponse,
  requireOrganizationsActor,
} from "@/lib/api/organizations";
import { uploadProjectFile } from "@/lib/services/crm-admin/projects/files";
import { getProject } from "@/lib/services/crm-admin/projects/queries";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const project = await getProject(gate.actor, id);
    return NextResponse.json({ files: project.attachments ?? [] });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}

export async function POST(request: Request, ctx: Ctx) {
  const gate = await requireOrganizationsActor();
  if (!gate.ok) return gate.response;
  try {
    const { id } = await ctx.params;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل الزامی است." },
        { status: 400 },
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const project = await uploadProjectFile(gate.actor, id, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return organizationsErrorResponse(error);
  }
}
