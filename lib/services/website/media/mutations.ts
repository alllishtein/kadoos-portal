import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { getStorageProvider } from "@/lib/providers/storage";
import {
  websiteMediaCreateSchema,
  websiteMediaUpdateSchema,
} from "@/lib/validations/website";
import type { Prisma } from "@prisma/client";

import { WebsiteServiceError } from "../errors";
import {
  assertWebsiteCapability,
  assertWebsiteCmsAccess,
} from "../permissions";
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
  await assertWebsiteCmsAccess(actor);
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
  await assertWebsiteCmsAccess(actor);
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
  await assertWebsiteCmsAccess(actor);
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
  await assertWebsiteCmsAccess(actor);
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
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMedia.count({ where: notDeleted });
}

function slugifyMediaTag(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

async function ensureMediaTags(
  tx: Prisma.TransactionClient,
  titles: string[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const title of titles) {
    const slug = slugifyMediaTag(title) || `mtag-${Date.now()}`;
    const tag = await tx.websiteMediaTag.upsert({
      where: { slug },
      create: { slug, title },
      update: { title },
      select: { id: true },
    });
    ids.push(tag.id);
  }
  return ids;
}

/** Update alt text, caption, folder, tags. */
export async function updateWebsiteMedia(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_MEDIA");
  const parsed = websiteMediaUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const existing = await findActiveMediaById(prisma, data.id);
  if (!existing) {
    throw new WebsiteServiceError("Media not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    if (data.tagTitles) {
      const tagIds = await ensureMediaTags(tx, data.tagTitles);
      await tx.websiteMediaTagOnMedia.deleteMany({ where: { mediaId: data.id } });
      if (tagIds.length > 0) {
        await tx.websiteMediaTagOnMedia.createMany({
          data: tagIds.map((tagId) => ({ mediaId: data.id, tagId })),
        });
      }
    }

    const media = await tx.websiteMedia.update({
      where: { id: data.id },
      data: {
        ...(data.altText !== undefined ? { altText: data.altText } : {}),
        ...(data.caption !== undefined ? { caption: data.caption } : {}),
        ...(data.folder !== undefined ? { folder: data.folder } : {}),
      },
      include: {
        tags: { include: { tag: true } },
        versions: { orderBy: { version: "desc" }, take: 10 },
      },
    });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MEDIA_UPDATED",
      entityType: "WebsiteMedia",
      entityId: media.id,
      actorId: actor.id,
      metadata: { folder: media.folder },
    });

    return media;
  });
}

/**
 * Replace media bytes — archives prior file as WebsiteMediaVersion and bumps version.
 */
export async function replaceWebsiteMedia(
  actor: Actor,
  mediaId: string,
  input: {
    filename: string;
    mimeType: string;
    bytes: Buffer;
    note?: string | null;
  },
) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_MEDIA");
  const existing = await findActiveMediaById(prisma, mediaId);
  if (!existing) {
    throw new WebsiteServiceError("Media not found", "NOT_FOUND");
  }

  const folder = existing.folder || "/";
  const safeName = sanitizeFilename(input.filename) || "file";
  const id = `m${Date.now().toString(36)}`;
  const relativePath = `website${folder === "/" ? "" : folder}/${id}-${safeName}`;

  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, input.bytes);

  try {
    return await prisma.$transaction(async (tx) => {
      await tx.websiteMediaVersion.create({
        data: {
          mediaId: existing.id,
          version: existing.version,
          filename: existing.filename,
          storagePath: existing.storagePath,
          mimeType: existing.mimeType,
          sizeBytes: existing.sizeBytes,
          note: input.note ?? "replace",
          createdById: actor.id,
        },
      });

      const nextVersion = existing.version + 1;
      const media = await tx.websiteMedia.update({
        where: { id: existing.id },
        data: {
          filename: safeName,
          storagePath: stored.relativePath,
          mimeType: input.mimeType || "application/octet-stream",
          sizeBytes: stored.sizeBytes,
          kind: guessKind(input.mimeType),
          version: nextVersion,
        },
        include: {
          tags: { include: { tag: true } },
          versions: { orderBy: { version: "desc" }, take: 10 },
        },
      });

      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "MEDIA_REPLACED",
        entityType: "WebsiteMedia",
        entityId: media.id,
        actorId: actor.id,
        metadata: {
          version: nextVersion,
          previousVersion: existing.version,
        },
      });

      return media;
    });
  } catch (error) {
    try {
      await storage.delete(stored.relativePath);
    } catch {
      // ignore
    }
    throw error;
  }
}

export async function listWebsiteMediaVersions(actor: Actor, mediaId: string) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMediaVersion.findMany({
    where: { mediaId },
    orderBy: { version: "desc" },
  });
}

export async function listWebsiteMediaTags(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMediaTag.findMany({
    orderBy: { title: "asc" },
    include: { _count: { select: { media: true } } },
  });
}
