import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  ensureWebsiteMenu,
  listWebsiteMenus,
  upsertWebsiteMenuItem,
} from "@/lib/services/website/settings/mutations";
import type { WebsiteMenuLocation } from "@prisma/client";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const menus = await listWebsiteMenus(authResult.actor);
    return NextResponse.json({ menus });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body = (await request.json()) as {
      action?: string;
      location?: WebsiteMenuLocation;
      title?: string;
      item?: unknown;
    };
    if (body.action === "ensure" && body.location && body.title) {
      const menu = await ensureWebsiteMenu(
        authResult.actor,
        body.location,
        body.title,
      );
      return NextResponse.json({ menu }, { status: 201 });
    }
    if (body.item) {
      const item = await upsertWebsiteMenuItem(authResult.actor, body.item);
      return NextResponse.json({ item }, { status: 201 });
    }
    return NextResponse.json(
      { error: "VALIDATION", message: "action=ensure or item required" },
      { status: 400 },
    );
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
