import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  getWebsiteCampaignStats,
  listWebsiteCampaigns,
  softDeleteWebsiteCampaign,
  upsertWebsiteCampaign,
} from "@/lib/services/website/campaigns";
import { getWebsiteOrigin } from "@/lib/website/seo";
import { buildCampaignUrl } from "@/lib/services/website/campaigns";

export async function GET(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (id) {
      const stats = await getWebsiteCampaignStats(authResult.actor, id);
      const landing = stats.campaign
        ? stats.campaign
        : null;
      void landing;
      const pages = await listWebsiteCampaigns(authResult.actor);
      const current = pages.find((item) => item.id === id);
      const campaignUrl = buildCampaignUrl(
        getWebsiteOrigin(),
        current?.pages[0]?.slug ?? null,
        stats.campaign,
      );
      return NextResponse.json({ ...stats, campaignUrl });
    }
    const campaigns = await listWebsiteCampaigns(authResult.actor, {
      status: (searchParams.get("status") as never) || undefined,
    });
    return NextResponse.json({ campaigns });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body = await request.json();
    const campaign = await upsertWebsiteCampaign(authResult.actor, body);
    return NextResponse.json({ campaign });
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "VALIDATION" }, { status: 400 });
    }
    const result = await softDeleteWebsiteCampaign(authResult.actor, id);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
