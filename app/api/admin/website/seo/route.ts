import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsiteSeo,
  upsertWebsiteSeo,
} from "@/lib/services/website/settings/mutations";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const items = await listWebsiteSeo(authResult.actor);
    return NextResponse.json({ items });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const seo = await upsertWebsiteSeo(authResult.actor, body);
    return NextResponse.json({ seo }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
