import { readFile } from "node:fs/promises";

import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Public marketing media bytes — only WebsiteMedia under website/ namespace.
 * Does not expose recruitment/payslip private roots.
 */
export async function GET(_request: Request, context: Ctx) {
  const { id } = await context.params;
  const media = await prisma.websiteMedia.findFirst({
    where: { id, deletedAt: null },
    select: {
      storagePath: true,
      mimeType: true,
      filename: true,
    },
  });

  if (!media) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  if (
    !media.storagePath.startsWith("website/") &&
    media.storagePath !== "website"
  ) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  try {
    const storage = getStorageProvider();
    const absolute = storage.resolveAbsolute(media.storagePath);
    const bytes = await readFile(absolute);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": media.mimeType || "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(media.filename)}"`,
        "Cache-Control":
          "public, max-age=604800, stale-while-revalidate=2592000, immutable",
        Vary: "Accept",
      },
    });
  } catch {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
}
