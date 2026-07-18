import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  getWebsitePost,
  softDeleteWebsitePost,
  transitionWebsitePost,
  updateWebsitePost,
} from "@/lib/services/website/posts/mutations";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const post = await getWebsitePost(authResult.actor, id);
    return NextResponse.json({ post });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const post = await updateWebsitePost(authResult.actor, { ...body, id });
    return NextResponse.json({ post });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const result = await softDeleteWebsitePost(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

/** POST /api/admin/website/posts/[id]/publish via query? Use nested route below. */
export async function PUT(request: Request, context: Ctx) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const post = await transitionWebsitePost(authResult.actor, {
      ...body,
      id,
    });
    return NextResponse.json({ post });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
