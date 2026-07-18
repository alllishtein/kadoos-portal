import { NextResponse } from "next/server";

import { websiteErrorResponse } from "@/lib/api/website";
import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import { appendAuditEvent } from "@/lib/services/audit/events";

/**
 * Anonymous public attachment upload — website/ namespace only.
 * Used by contact form optional files.
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "VALIDATION", message: "فایل نامعتبر است." },
        { status: 400 },
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "VALIDATION", message: "حداکثر حجم ۵ مگابایت." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = file.name
      .replace(/[^\w.\-()\u0600-\u06FF]+/g, "_")
      .slice(0, 120);
    const storagePath = `website/public-intake/${Date.now()}-${safeName || "file"}`;
    const storage = getStorageProvider();
    await storage.save(storagePath, bytes);

    const media = await prisma.$transaction(async (tx) => {
      const row = await tx.websiteMedia.create({
        data: {
          kind: file.type.startsWith("image/") ? "IMAGE" : "DOCUMENT",
          filename: safeName || "attachment",
          storagePath,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          folder: "/public-intake",
        },
      });
      await appendAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "MEDIA_PUBLIC_UPLOAD",
        entityType: "WebsiteMedia",
        entityId: row.id,
        actorId: null,
        actorName: "بازدیدکننده",
        occurredAt: new Date(),
        sensitivity: "INTERNAL",
        metadata: { storagePath },
      });
      return row;
    });

    return NextResponse.json(
      { ok: true, id: media.id, url: `/api/website/media/${media.id}` },
      { status: 201 },
    );
  } catch (error) {
    return websiteErrorResponse(error);
  }
}
