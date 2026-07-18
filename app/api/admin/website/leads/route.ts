import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  createWebsiteLead,
  listWebsiteLeads,
  updateWebsiteLead,
} from "@/lib/services/website/leads";

export async function GET(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const result = await listWebsiteLeads(authResult.actor, {
      page: Number(searchParams.get("page") ?? 1),
      pageSize: Number(searchParams.get("pageSize") ?? 20),
      status: (searchParams.get("status") as never) || undefined,
      source: (searchParams.get("source") as never) || undefined,
      campaignId: searchParams.get("campaignId") ?? undefined,
      q: searchParams.get("q") ?? undefined,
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
    const body = await request.json();
    const lead = await createWebsiteLead(authResult.actor, body);
    return NextResponse.json({ lead });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body = await request.json();
    const lead = await updateWebsiteLead(authResult.actor, body);
    return NextResponse.json({ lead });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
