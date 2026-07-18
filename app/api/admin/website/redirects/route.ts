import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsiteRedirects,
  softDeleteWebsiteRedirect,
  upsertWebsiteRedirect,
} from "@/lib/services/website/settings/mutations";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const redirects = await listWebsiteRedirects(authResult.actor);
    return NextResponse.json({ redirects });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const redirect = await upsertWebsiteRedirect(authResult.actor, body);
    return NextResponse.json({ redirect }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "VALIDATION", message: "id required" },
        { status: 400 },
      );
    }
    const result = await softDeleteWebsiteRedirect(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
