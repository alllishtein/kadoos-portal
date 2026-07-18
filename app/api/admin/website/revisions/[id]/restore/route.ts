import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import { restoreWebsiteRevision } from "@/lib/services/website/revisions/mutations";

type Ctx = { params: Promise<{ id: string }> };

/**
 * POST /api/admin/website/revisions/[id]/restore
 */
export async function POST(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;

  try {
    const { id } = await context.params;
    const restored = await restoreWebsiteRevision(authResult.actor, id);
    return NextResponse.json({ restored });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
