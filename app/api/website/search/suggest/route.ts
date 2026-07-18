import { NextResponse } from "next/server";

import { getSearchSuggestions } from "@/lib/services/website/public-search";

/**
 * Public search autocomplete / suggestions / trending — marketing only.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const data = await getSearchSuggestions(q);
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
    },
  });
}
