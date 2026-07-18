import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import { softDeleteWebsiteMedia } from "@/lib/services/website/media/mutations";
import { findActiveMediaById } from "@/lib/services/website/repository";
import { prisma } from "@/lib/db/prisma";
import { assertWebsiteCmsAccess } from "@/lib/services/website/permissions";
import { WebsiteServiceError } from "@/lib/services/website/errors";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    await assertWebsiteCmsAccess(authResult.actor);
    const { id } = await context.params;
    const media = await findActiveMediaById(prisma, id);
    if (!media) {
      throw new WebsiteServiceError("Media not found", "NOT_FOUND");
    }
    return NextResponse.json({ media });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const result = await softDeleteWebsiteMedia(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
