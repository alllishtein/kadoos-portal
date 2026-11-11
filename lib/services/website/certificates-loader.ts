/**
 * Certificates page resolver — CMS groups/catalog with static fallback.
 * Resolves optional mediaId → preview / download URL.
 */

import {
  certificatesFinalCta,
  certificatesHero,
  certificatesIntro,
  websiteCertificates,
  type CertificateItem,
  type CertificatesHeroContent,
} from "@/lib/website/certificates-content";
import { publicMediaUrl, resolvePublicMediaMany } from "./media-loader";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type CertificateGroup = {
  id: string;
  title: string;
  description?: string;
};

export type CertificateItemResolved = CertificateItem & {
  mediaId?: string | null;
  previewImageUrl?: string | null;
  groupId?: string | null;
};

export type CertificatesContent = {
  hero: CertificatesHeroContent;
  intro: typeof certificatesIntro;
  groups: CertificateGroup[];
  items: CertificateItemResolved[];
  finalCta: typeof certificatesFinalCta;
  source: "cms" | "static";
  locale: string;
};

const DEFAULT_GROUPS: CertificateGroup[] = [
  {
    id: "all",
    title: "همه گواهینامه‌ها",
    description: "فهرست عمومی مدارک اعتبارسنجی.",
  },
];

async function resolveCertificateMedia(
  items: CertificateItemResolved[],
): Promise<CertificateItemResolved[]> {
  const ids = items
    .map((item) => item.mediaId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return items;
  const mediaMap = await resolvePublicMediaMany(ids);
  return items.map((item) => {
    if (!item.mediaId) return item;
    const media = mediaMap.get(item.mediaId);
    if (!media) return item;
    const url = media.url || publicMediaUrl(item.mediaId);
    return {
      ...item,
      previewImageUrl: url,
      downloadHref: item.downloadHref || url,
    };
  });
}

export async function getCertificatesContent(
  locale = "fa",
): Promise<CertificatesContent> {
  const page = await loadPublishedPage("certificates", locale);
  const map = sectionMap(page);

  // An explicitly emptied CMS catalog stays empty (admin deleted every item);
  // the static placeholders only apply when no catalog section exists.
  const catalogRaw = map.get("catalog");
  const emptiedCatalog =
    catalogRaw != null &&
    typeof catalogRaw === "object" &&
    !Array.isArray(catalogRaw) &&
    Array.isArray((catalogRaw as { items?: unknown }).items) &&
    (catalogRaw as { items: unknown[] }).items.length === 0;
  const rawItems = emptiedCatalog
    ? []
    : resolveItemsSection(
        map,
        "catalog",
        websiteCertificates as CertificateItemResolved[],
      );
  const items = await resolveCertificateMedia(rawItems);

  return {
    hero: resolveSection(map, "hero", certificatesHero),
    intro: resolveSection(map, "intro", certificatesIntro),
    groups: resolveItemsSection(map, "groups", DEFAULT_GROUPS),
    items,
    finalCta: resolveSection(map, "cta", certificatesFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
