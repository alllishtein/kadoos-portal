/**
 * Shared CMS → typed-content resolution helpers (Sprint 9).
 * Static `lib/website/*` modules remain fallback sources of truth for shapes.
 */

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type PublishedPageWithSections = {
  id: string;
  slug: string;
  title: string;
  sections: {
    id: string;
    key: string;
    title: string | null;
    sortOrder: number;
    data: Prisma.JsonValue;
  }[];
  seo: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    twitterTitle: string | null;
    twitterDescription: string | null;
    canonicalPath: string | null;
    robotsIndex: boolean;
    robotsFollow: boolean;
    jsonLd: Prisma.JsonValue | null;
    sitemapInclude: boolean;
  } | null;
};

export async function loadPublishedPage(
  slug: string,
  locale = "fa",
): Promise<PublishedPageWithSections | null> {
  const now = new Date();
  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      deletedAt: null,
      locale,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    include: {
      sections: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          key: true,
          title: true,
          sortOrder: true,
          data: true,
        },
      },
      seo: true,
    },
  });
  return page;
}

export function sectionMap(
  page: PublishedPageWithSections | null,
): Map<string, Prisma.JsonValue> {
  const map = new Map<string, Prisma.JsonValue>();
  if (!page) return map;
  for (const section of page.sections) {
    map.set(section.key, section.data);
  }
  return map;
}

/** Prefer CMS JSON when it looks like a non-empty object/array; else fallback. */
export function resolveSection<T>(
  map: Map<string, Prisma.JsonValue>,
  key: string,
  fallback: T,
): T {
  const raw = map.get(key);
  if (raw == null) return fallback;
  if (typeof raw !== "object") return fallback;
  if (Array.isArray(raw)) {
    return (raw.length > 0 ? (raw as T) : fallback) as T;
  }
  if (Object.keys(raw as object).length === 0) return fallback;
  return raw as T;
}

export function resolveItemsSection<T>(
  map: Map<string, Prisma.JsonValue>,
  key: string,
  fallback: T[],
): T[] {
  const raw = map.get(key);
  if (raw == null) return fallback;
  if (Array.isArray(raw)) {
    return raw.length > 0 ? (raw as T[]) : fallback;
  }
  if (
    typeof raw === "object" &&
    raw !== null &&
    "items" in raw &&
    Array.isArray((raw as { items: unknown }).items)
  ) {
    const items = (raw as { items: T[] }).items;
    return items.length > 0 ? items : fallback;
  }
  return fallback;
}

export async function getWebsiteSettingJson<T>(
  key: string,
  fallback: T,
): Promise<T> {
  const row = await prisma.websiteSetting.findUnique({ where: { key } });
  if (!row || row.value == null) return fallback;
  return row.value as T;
}
