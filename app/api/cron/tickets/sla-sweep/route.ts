import { NextResponse } from "next/server";
import { z } from "zod";

import { processTicketSlaSweep } from "@/lib/services/tickets/sla-sweep";

function verifyCronSecret(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  return auth.slice(7) === secret;
}

const bodySchema = z.object({
  batchSize: z.coerce.number().int().min(1).max(500).optional(),
});

/** ADR-044 — scan at-risk / newly breached tickets; Option A notify. */
export async function POST(request: Request) {
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "VALIDATION" }, { status: 400 });
    }

    const stats = await processTicketSlaSweep({
      batchSize: parsed.data.batchSize,
    });
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[cron.tickets.sla-sweep]", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
