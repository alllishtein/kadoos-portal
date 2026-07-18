import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { getStorageProvider } from "@/lib/providers/storage";
import { websiteMediaCreateSchema } from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import { assertWebsiteCmsAccess } from "../permissions";
import { findActiveMediaById, notDeleted } from "../repository";

export { listWebsiteMedia } from "./queries";

function guessKind(mimeType: string): "IMAGE" | "DOCUMENT" | "VIDEO" | "OTHER" {
  if (mimeType.startsWith("image/")) return "IMAGE";
  if (mimeType.startsWith("video/")) return "VIDEO";
  if (
    mimeType.includes("pdf") ||
    mimeType.includes("document") ||
    mimeType.includes("msword") ||
    mimeType.includes("sheet")
  ) {
    return "DOCUMENT";
  }
  return "OTHER";
}

function sanitizeFilename(name: string): string {
  return name
    .trim()
    .replace(/[^\w.\u0600-\u06FF-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 180);
}

/**
 * Register a media row after bytes are saved via storage provider.
 */
export async function registerWebsiteMedia(actor: Actor, raw: unknown) {
  assertWebsiteCmsAccess(actor);
  const parsed = websiteMediaCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const media = await tx.websiteMedia.create({
      data: {
        kind: data.kind,
        filename: data.filename,
        storagePath: data.storagePath,
        mimeType: data.mimeType,
        sizeBytes: data.sizeBytes,
        altText: data.altText ?? null,
        caption: data.caption ?? null,
        folder: data.folder,
        width: data.width ?? null,
        height: data.height ?? null,
      },
    });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MEDIA_CREATED",
      entityType: "WebsiteMedia",
      entityId: media.id,
      actorId: actor.id,
      metadata: { filename: media.filename, folder: media.folder },
    });

    return media;
  });
}

/** Save bytes under website/ namespace then register metadata. */
export async function uploadWebsiteMedia(
  actor: Actor,
  input: {
    filename: string;
    mimeType: string;
    bytes: Buffer;
    folder?: string;
    altText?: string | null;
    caption?: string | null;
  },
) {
  assertWebsiteCmsAccess(actor);
  const folder = (input.folder?.trim() || "/").replace(/\/+$/, "") || "/";
  const safeName = sanitizeFilename(input.filename) || "file";
  const id = `m${Date.now().toString(36)}`;
  const relativePath = `website${folder === "/" ? "" : folder}/${id}-${safeName}`;

  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.bytes);

  try {
    return await registerWebsiteMedia(actor, {
      kind: guessKind(input.mimeType),
      filename: safeName,
      storagePath: stored.relativePath,
      mimeType: input.mimeType || "application/octet-stream",
      sizeBytes: stored.sizeBytes,
      folder,
      altText: input.altText ?? null,
      caption: input.caption ?? null,
    });
  } catch (error) {
    try {
      await storage.delete(stored.relativePath);
    } catch {
      // ignore cleanup failure
    }
    throw error;
  }
}

export async function softDeleteWebsiteMedia(actor: Actor, id: string) {
  assertWebsiteCmsAccess(actor);
  const media = await findActiveMediaById(prisma, id);
  if (!media) {
    throw new WebsiteServiceError("Media not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteMedia.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MEDIA_DELETED",
      entityType: "WebsiteMedia",
      entityId: id,
      actorId: actor.id,
      metadata: { filename: media.filename },
    });

    return { id };
  });
}

export async function deleteWebsiteMedia(actor: Actor, id: string) {
  return softDeleteWebsiteMedia(actor, id);
}

export async function purgeWebsiteMedia(actor: Actor, id: string) {
  assertWebsiteCmsAccess(actor);
  const media = await prisma.websiteMedia.findFirst({
    where: { id, deletedAt: { not: null } },
  });
  if (!media) {
    throw new WebsiteServiceError("Deleted media not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteMedia.delete({ where: { id } });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MEDIA_PURGED",
      entityType: "WebsiteMedia",
      entityId: id,
      actorId: actor.id,
      metadata: { filename: media.filename },
    });

    try {
      const storage = getStorageProvider();
      await storage.delete(media.storagePath);
    } catch {
      // Soft-fail storage cleanup.
    }

    return { id };
  });
}

export async function countActiveWebsiteMedia(actor: Actor) {
  assertWebsiteCmsAccess(actor);
  return prisma.websiteMedia.count({ where: notDeleted });
}
