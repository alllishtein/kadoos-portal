import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsiteFormSubmissions,
  updateWebsiteFormSubmission,
} from "@/lib/services/website/forms/mutations";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id: formId } = await context.params;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as
      | "NEW"
      | "READ"
      | "ARCHIVED"
      | null;
    const page = Number(searchParams.get("page") ?? "1");
    const pageSize = Number(searchParams.get("pageSize") ?? "20");
    const result = await listWebsiteFormSubmissions(authResult.actor, {
      formId,
      status: status ?? undefined,
      page,
      pageSize,
    });
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const submission = await updateWebsiteFormSubmission(
      authResult.actor,
      body,
    );
    return NextResponse.json({ submission });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
