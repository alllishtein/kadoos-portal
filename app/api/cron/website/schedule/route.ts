import { NextResponse } from "next/server";

import { processWebsiteSchedule } from "@/lib/services/website/schedule";

/** Same CRON_SECRET bearer check as notifications/dispatch and tickets/sla-sweep. */
function verifyCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  return auth.slice(7) === secret;
}

/**
 * Flip due WebsitePage / WebsitePost rows from SCHEDULED → PUBLISHED.
 * Idempotent. Ops: schedule every 2–5 minutes alongside other crons.
 */
export async function POST(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const stats = await processWebsiteSchedule();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[cron.website.schedule]", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
