import { NextResponse } from "next/server";

import { unsubscribeWebsiteNewsletter } from "@/lib/services/website/newsletter";
import { WebsiteServiceError } from "@/lib/services/website/errors";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; token?: string };
    const result = await unsubscribeWebsiteNewsletter(body);
    return NextResponse.json({ ok: true, id: result.id });
  } catch (error) {
    if (error instanceof WebsiteServiceError) {
      return NextResponse.json(
        { error: error.code },
        { status: error.code === "NOT_FOUND" ? 404 : 400 },
      );
    }
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
