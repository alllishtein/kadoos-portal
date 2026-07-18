/**
 * Landing page public loader — CMS LANDING pages at /lp/:slug (Sprint 13).
 */

import { prisma } from "@/lib/db/prisma";

import { publishedVisibleWhere } from "./repository";
import { loadPublishedPage, resolveSection, sectionMap } from "./resolve";

export type LandingPageContent = {
  slug: string;
  title: string;
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: { href: string; label: string };
    secondaryCta?: { href: string; label: string };
  };
  sections: { key: string; title: string | null; data: unknown }[];
  cta: {
    title: string;
    description: string;
    href: string;
    label: string;
  };
  campaignId: string | null;
};

const DEFAULT_LANDING: Omit<LandingPageContent, "slug" | "title" | "campaignId"> =
  {
    hero: {
      eyebrow: "// LANDING",
      title: "فرودگاه کمپین",
      description: "این صفحه از CMS مدیریت می‌شود.",
      primaryCta: { href: "/consultation", label: "درخواست مشاوره" },
    },
    sections: [],
    cta: {
      title: "آماده شروع هستید؟",
      description: "با تیم مهندسی کادوس در ارتباط باشید.",
      href: "/contact",
      label: "تماس با ما",
    },
  };

export async function getLandingPageContent(
  slug: string,
): Promise<LandingPageContent | null> {
  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      pageKind: "LANDING",
      ...publishedVisibleWhere(),
    },
    include: {
      sections: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
      },
      seo: true,
    },
  });

  if (!page) {
    // Fallback: try published page loader only if marked LANDING via resolve
    const published = await loadPublishedPage(slug);
    if (!published) return null;
    // SYSTEM pages are not landings
    return null;
  }

  const map = sectionMap({
    id: page.id,
    slug: page.slug,
    title: page.title,
    sections: page.sections.map((s) => ({
      id: s.id,
      key: s.key,
      title: s.title,
      sortOrder: s.sortOrder,
      data: s.data,
    })),
    seo: page.seo,
  });

  const hero = resolveSection(map, "hero", DEFAULT_LANDING.hero);
  const cta = resolveSection(map, "cta", DEFAULT_LANDING.cta);

  return {
    slug: page.slug,
    title: page.title,
    hero,
    sections: page.sections
      .filter((s) => s.key !== "hero" && s.key !== "cta")
      .map((s) => ({ key: s.key, title: s.title, data: s.data })),
    cta,
    campaignId: page.campaignId,
  };
}

export async function listPublishedLandingSlugs(): Promise<string[]> {
  const rows = await prisma.websitePage.findMany({
    where: {
      pageKind: "LANDING",
      ...publishedVisibleWhere(),
    },
    select: { slug: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((row) => row.slug);
}
