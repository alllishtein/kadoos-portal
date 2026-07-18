/**
 * Public media resolver — WebsiteMedia library paths for marketing surfaces.
 * CDN-ready via resolveCdnMediaUrl (Sprint 14).
 */

import { prisma } from "@/lib/db/prisma";

import { publicMediaUrl, resolveCdnMediaUrl } from "./cdn";

export type PublicMediaRef = {
  id: string;
  filename: string;
  mimeType: string;
  altText: string | null;
  /** Public URL (CDN when configured, else origin media route) */
  url: string;
  kind: string;
};

export { publicMediaUrl };

export async function resolvePublicMedia(
  mediaId: string | null | undefined,
): Promise<PublicMediaRef | null> {
  if (!mediaId) return null;
  const media = await prisma.websiteMedia.findFirst({
    where: { id: mediaId, deletedAt: null },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      altText: true,
      kind: true,
      storagePath: true,
    },
  });
  if (!media) return null;
  // Guard: only website/ namespace paths are public.
  if (
    !media.storagePath.startsWith("website/") &&
    !media.storagePath.startsWith("website")
  ) {
    return null;
  }
  return {
    id: media.id,
    filename: media.filename,
    mimeType: media.mimeType,
    altText: media.altText,
    kind: media.kind,
    url: await resolveCdnMediaUrl(media.id, {
      storagePath: media.storagePath,
    }),
  };
}

export async function resolvePublicMediaMany(
  ids: string[],
): Promise<Map<string, PublicMediaRef>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map();
  const rows = await prisma.websiteMedia.findMany({
    where: { id: { in: unique }, deletedAt: null },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      altText: true,
      kind: true,
      storagePath: true,
    },
  });
  const map = new Map<string, PublicMediaRef>();
  for (const media of rows) {
    if (
      !media.storagePath.startsWith("website/") &&
      media.storagePath !== "website"
    ) {
      continue;
    }
    map.set(media.id, {
      id: media.id,
      filename: media.filename,
      mimeType: media.mimeType,
      altText: media.altText,
      kind: media.kind,
      url: await resolveCdnMediaUrl(media.id, {
        storagePath: media.storagePath,
      }),
    });
  }
  return map;
}
