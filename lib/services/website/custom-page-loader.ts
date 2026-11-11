/**
 * Public loader for CMS custom pages at `/{slug}` (SYSTEM pages without a
 * dedicated marketing route). Built-in marketing slugs keep their own routes.
 */

import { prisma } from "@/lib/db/prisma";
import { isCustomPagePath, isMarketingPath } from "@/lib/website/routes";

import {
  resolveContentBlocks,
  type ResolvedContentBlock,
} from "./content-blocks";
import { publishedVisibleWhere } from "./repository";

export type CustomPageContent = {
  slug: string;
  title: string;
  blocks: ResolvedContentBlock[];
};

export function isCustomPageSlug(slug: string): boolean {
  const path = `/${slug}`;
  return isCustomPagePath(path) && !isMarketingPath(path);
}

export async function getCustomPageContent(
  slug: string,
  locale = "fa",
): Promise<CustomPageContent | null> {
  if (!isCustomPageSlug(slug)) return null;

  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      locale,
      pageKind: "SYSTEM",
      ...publishedVisibleWhere(),
    },
    select: {
      slug: true,
      title: true,
      sections: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
        select: { key: true, title: true, data: true },
      },
    },
  });
  if (!page) return null;

  return {
    slug: page.slug,
    title: page.title,
    blocks: await resolveContentBlocks(page.sections),
  };
}

export async function listPublishedCustomPageSlugs(): Promise<string[]> {
  const rows = await prisma.websitePage.findMany({
    where: { pageKind: "SYSTEM", ...publishedVisibleWhere() },
    select: { slug: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((row) => row.slug).filter(isCustomPageSlug);
}
