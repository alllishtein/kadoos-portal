import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsitePages,
  upsertWebsitePage,
} from "@/lib/services/website/pages/mutations";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const pages = await listWebsitePages(authResult.actor);
    return NextResponse.json({ pages });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const page = await upsertWebsitePage(authResult.actor, body);
    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
