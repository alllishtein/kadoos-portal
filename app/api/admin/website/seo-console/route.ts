import { NextResponse } from "next/server";

import {
  requireWebsiteActor,
  websiteErrorResponse,
} from "@/lib/api/website";
import {
  getWebsiteSeoConsole,
  resolveWebsiteSeoIssue,
  runWebsiteSeoScan,
} from "@/lib/services/website/seo-console";

export async function GET() {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const data = await getWebsiteSeoConsole(authResult.actor);
    return NextResponse.json(data);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const authResult = await requireWebsiteActor();
  if (!authResult.ok) return authResult.response;
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      id?: string;
    };
    if (body.action === "resolve" && body.id) {
      const issue = await resolveWebsiteSeoIssue(authResult.actor, body.id);
      return NextResponse.json({ issue });
    }
    const result = await runWebsiteSeoScan(authResult.actor);
    return NextResponse.json(result);
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
