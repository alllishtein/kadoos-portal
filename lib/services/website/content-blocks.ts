/**
 * Simple CMS content blocks (heading + text + optional image) stored as
 * `WebsiteSection.data` — used by custom pages (`/{slug}`) and landings.
 */

import type { Prisma } from "@prisma/client";

import { resolvePublicMediaMany } from "./media-loader";

export type ContentBlockData = {
  type: "content";
  heading?: string | null;
  body?: string | null;
  mediaId?: string | null;
  imageAlt?: string | null;
  imageCaption?: string | null;
};

export type ResolvedContentBlock = {
  key: string;
  heading: string | null;
  paragraphs: string[];
  image: { url: string; alt: string; caption: string | null } | null;
};

type SectionLike = {
  key: string;
  title: string | null;
  data: Prisma.JsonValue | unknown;
};

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Read heading/body/media from block data (tolerates title/description legacy keys). */
export function readContentBlock(data: unknown): ContentBlockData | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const raw = data as Record<string, unknown>;
  const heading = str(raw.heading) ?? str(raw.title);
  const bodyValue = raw.body ?? raw.description ?? raw.text;
  const body = Array.isArray(bodyValue)
    ? bodyValue.filter((p): p is string => typeof p === "string").join("\n\n")
    : str(bodyValue);
  const mediaId = str(raw.mediaId);
  if (!heading && !body && !mediaId) return null;
  return {
    type: "content",
    heading,
    body,
    mediaId,
    imageAlt: str(raw.imageAlt),
    imageCaption: str(raw.imageCaption),
  };
}

function splitParagraphs(body: string | null | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export async function resolveContentBlocks(
  sections: SectionLike[],
): Promise<ResolvedContentBlock[]> {
  const parsed = sections
    .map((section) => ({ section, block: readContentBlock(section.data) }))
    .filter(
      (row): row is { section: SectionLike; block: ContentBlockData } =>
        row.block !== null,
    );

  const mediaIds = parsed
    .map((row) => row.block.mediaId)
    .filter((id): id is string => Boolean(id));
  const media = await resolvePublicMediaMany(mediaIds);

  return parsed.map(({ section, block }) => {
    const ref = block.mediaId ? media.get(block.mediaId) : undefined;
    return {
      key: section.key,
      heading: block.heading ?? section.title ?? null,
      paragraphs: splitParagraphs(block.body),
      image: ref
        ? {
            url: ref.url,
            alt: block.imageAlt ?? ref.altText ?? block.heading ?? "",
            caption: block.imageCaption ?? null,
          }
        : null,
    };
  });
}
