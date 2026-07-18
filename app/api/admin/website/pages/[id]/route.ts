import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  getWebsitePage,
  softDeleteWebsitePage,
  upsertWebsitePage,
} from "@/lib/services/website/pages/mutations";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const page = await getWebsitePage(authResult.actor, id);
    return NextResponse.json({ page });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const existing = await getWebsitePage(authResult.actor, id);
    const body = (await request.json()) as Record<string, unknown>;
    const page = await upsertWebsitePage(authResult.actor, {
      slug: existing.slug,
      title: body.title ?? existing.title,
      status: body.status ?? existing.status,
      locale: body.locale ?? existing.locale,
      sortOrder: body.sortOrder ?? existing.sortOrder,
      publishedAt:
        body.publishedAt === undefined
          ? existing.publishedAt
          : body.publishedAt,
      scheduledAt:
        body.scheduledAt === undefined
          ? existing.scheduledAt
          : body.scheduledAt,
    });
    return NextResponse.json({ page });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const result = await softDeleteWebsitePage(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
