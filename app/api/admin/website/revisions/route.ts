import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import { listWebsiteRevisions } from "@/lib/services/website/revisions/queries";

/**
 * GET /api/admin/website/revisions?postId=… | ?pageId=…
 */
export async function GET(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId") ?? undefined;
    const pageId = searchParams.get("pageId") ?? undefined;
    const takeRaw = searchParams.get("take");
    const take = takeRaw ? Number(takeRaw) : 20;

    const revisions = await listWebsiteRevisions(authResult.actor, {
      postId,
      pageId,
      take: Number.isFinite(take) ? take : 20,
    });

    return NextResponse.json({ revisions });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
