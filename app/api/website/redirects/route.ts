import { NextResponse } from "next/server";

import { getPublicWebsiteRedirects } from "@/lib/services/website/public/redirects";

export async function GET() {
  const redirects = await getPublicWebsiteRedirects();
  return NextResponse.json(redirects, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
