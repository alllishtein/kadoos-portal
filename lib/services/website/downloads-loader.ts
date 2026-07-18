/**
 * Downloads page resolver — CMS categories/files with static fallback.
 * Resolves optional mediaId → public file URL.
 */

import {
  downloadCategories,
  downloadsFinalCta,
  downloadsHero,
  websiteDownloads,
  type DownloadCategoryGroup,
  type DownloadItem,
  type DownloadsHeroContent,
} from "@/lib/website/downloads-content";
import { publicMediaUrl, resolvePublicMediaMany } from "./media-loader";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type DownloadItemResolved = DownloadItem & {
  mediaId?: string | null;
  icon?: string | null;
};

export type DownloadsContent = {
  hero: DownloadsHeroContent;
  categories: DownloadCategoryGroup[];
  items: DownloadItemResolved[];
  finalCta: typeof downloadsFinalCta;
  source: "cms" | "static";
  locale: string;
};

async function resolveDownloadMedia(
  items: DownloadItemResolved[],
): Promise<DownloadItemResolved[]> {
  const ids = items
    .map((item) => item.mediaId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return items;
  const mediaMap = await resolvePublicMediaMany(ids);
  return items.map((item) => {
    if (!item.mediaId) return item;
    const media = mediaMap.get(item.mediaId);
    if (!media) return item;
    return {
      ...item,
      href: item.href || media.url || publicMediaUrl(item.mediaId),
    };
  });
}

export async function getDownloadsContent(
  locale = "fa",
): Promise<DownloadsContent> {
  const page = await loadPublishedPage("downloads", locale);
  const map = sectionMap(page);

  const rawItems = resolveItemsSection(
    map,
    "catalog",
    websiteDownloads as DownloadItemResolved[],
  );
  const items = await resolveDownloadMedia(rawItems);

  return {
    hero: resolveSection(map, "hero", downloadsHero),
    categories: resolveItemsSection(map, "categories", downloadCategories),
    items,
    finalCta: resolveSection(map, "cta", downloadsFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
