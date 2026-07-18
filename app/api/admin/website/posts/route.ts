import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  createWebsitePost,
  listWebsitePosts,
} from "@/lib/services/website/posts/mutations";
import type { WebsitePostKind, WebsitePublishStatus } from "@prisma/client";

export async function GET(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const kind = (searchParams.get("kind") ?? "BLOG") as WebsitePostKind;
    const status = searchParams.get("status") as WebsitePublishStatus | null;
    const q = searchParams.get("q") ?? undefined;
    const page = Number(searchParams.get("page") ?? "1");
    const pageSize = Number(searchParams.get("pageSize") ?? "20");
    const result = await listWebsitePosts(authResult.actor, {
      kind,
      status: status ?? undefined,
      q,
      page,
      pageSize,
    });
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body: unknown = await request.json();
    const post = await createWebsitePost(authResult.actor, body);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
