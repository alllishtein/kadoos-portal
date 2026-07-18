/**
 * Gallery page resolver — CMS albums/images with static gallery-content fallback.
 * Resolves optional mediaId → public image URL (website/ namespace only).
 */

import {
  galleryCategories,
  galleryFinalCta,
  galleryHero,
  websiteGallery,
  type GalleryCategoryFilter,
  type GalleryHeroContent,
  type GalleryItem,
} from "@/lib/website/gallery-content";
import { publicMediaUrl, resolvePublicMediaMany } from "./media-loader";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type GalleryItemResolved = GalleryItem & {
  mediaId?: string | null;
  imageUrl?: string | null;
  featured?: boolean;
};

export type GalleryContent = {
  hero: GalleryHeroContent;
  categories: GalleryCategoryFilter[];
  items: GalleryItemResolved[];
  featured: GalleryItemResolved[];
  albumsIntro: { eyebrow: string; title: string; description: string };
  finalCta: typeof galleryFinalCta;
  source: "cms" | "static";
  locale: string;
};

const DEFAULT_ALBUMS_INTRO = {
  eyebrow: "// ALBUMS",
  title: "آرشیو تصویری",
  description: "فیلتر دسته‌بندی روی محتوای گالری اعمال می‌شود.",
};

async function resolveGalleryMedia(
  items: GalleryItemResolved[],
): Promise<GalleryItemResolved[]> {
  const ids = items
    .map((item) => item.mediaId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return items;
  const mediaMap = await resolvePublicMediaMany(ids);
  return items.map((item) => {
    if (!item.mediaId) return item;
    const media = mediaMap.get(item.mediaId);
    if (!media) return { ...item, imageUrl: item.imageUrl ?? null };
    return {
      ...item,
      imageUrl: media.url || publicMediaUrl(item.mediaId),
      alt: item.alt || media.altText || item.title,
    };
  });
}

export async function getGalleryContent(
  locale = "fa",
): Promise<GalleryContent> {
  const page = await loadPublishedPage("gallery", locale);
  const map = sectionMap(page);

  const rawItems = resolveItemsSection(
    map,
    "catalog",
    websiteGallery as GalleryItemResolved[],
  );
  const items = await resolveGalleryMedia(rawItems);

  const featuredFallback = items.filter((item) => item.featured).length
    ? items.filter((item) => item.featured)
    : items.slice(0, 3);
  const featured = await resolveGalleryMedia(
    resolveItemsSection(map, "featured", featuredFallback),
  );

  return {
    hero: resolveSection(map, "hero", galleryHero),
    categories: resolveItemsSection(map, "categories", galleryCategories),
    items,
    featured,
    albumsIntro: resolveSection(map, "albums", DEFAULT_ALBUMS_INTRO),
    finalCta: resolveSection(map, "cta", galleryFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
