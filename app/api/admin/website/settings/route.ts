import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsiteSettings,
  upsertWebsiteSetting,
} from "@/lib/services/website/settings/mutations";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const settings = await listWebsiteSettings(authResult.actor);
    return NextResponse.json({ settings });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const setting = await upsertWebsiteSetting(authResult.actor, body);
    return NextResponse.json({ setting }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
