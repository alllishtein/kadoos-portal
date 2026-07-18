import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { isWebsiteMaintenanceEnvEnabled } from "@/lib/website/maintenance-env";
import { websiteLog } from "@/lib/website/log";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Liveness / readiness for load balancers and ops.
 * Does not expose internal ERP state.
 */
export async function GET() {
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const body = {
      ok: true,
      service: "kadoos-portal",
      website: true,
      db: "up",
      maintenance: isWebsiteMaintenanceEnvEnabled(),
      latencyMs: Date.now() - started,
      ts: new Date().toISOString(),
    };
    return NextResponse.json(body, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    websiteLog("error", "health.check_failed", {
      latencyMs: Date.now() - started,
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      {
        ok: false,
        service: "kadoos-portal",
        website: true,
        db: "down",
        latencyMs: Date.now() - started,
        ts: new Date().toISOString(),
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
