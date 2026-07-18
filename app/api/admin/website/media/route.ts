import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  listWebsiteMedia,
  registerWebsiteMedia,
} from "@/lib/services/website/media/mutations";

export async function GET(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const items = await listWebsiteMedia(authResult.actor, {
      folder: searchParams.get("folder") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    });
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
    const media = await registerWebsiteMedia(authResult.actor, body);
    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
