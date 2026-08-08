/**
 * Homepage content resolver — CMS sections with static home-content fallback.
 */

import {
  homeFaqPreview,
  homeFinalCta,
  homeHero,
  homeIntro,
  homeNews,
  homeProjects,
  homeRecruitment,
  homeServices,
  homeStats,
  homeWhyItems,
  type HomeFaqItem,
  type HomeHeroContent,
  type HomeIntroContent,
  type HomeNewsItem,
  type HomeProjectItem,
  type HomeServiceItem,
  type HomeStatItem,
  type HomeWhyItem,
} from "@/lib/website/home-content";
import { normalizeCompanyBrandFa } from "@/lib/brand/constants";
import { listPublicNewsArticles } from "./public/content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type HomeContent = {
  hero: HomeHeroContent;
  intro: HomeIntroContent;
  stats: HomeStatItem[];
  services: HomeServiceItem[];
  projects: HomeProjectItem[];
  whyItems: HomeWhyItem[];
  recruitment: typeof homeRecruitment;
  news: HomeNewsItem[];
  faqPreview: HomeFaqItem[];
  finalCta: typeof homeFinalCta;
  source: "cms" | "static" | "hybrid";
};

export async function getHomeContent(): Promise<HomeContent> {
  const page = await loadPublishedPage("home");
  const map = sectionMap(page);

  let news = resolveItemsSection(map, "news", homeNews);
  // Prefer live published news teasers when CMS has published NEWS posts.
  try {
    const live = await listPublicNewsArticles(1, 3);
    if (live.items.length > 0 && page) {
      news = live.items.map((item) => ({
        slug: item.slug,
        title: item.title,
        dateLabel: item.publishDateLabel,
        summary: item.summary,
      }));
    }
  } catch {
    // keep resolved news
  }

  const source = page ? (map.size > 0 ? "cms" : "hybrid") : "static";
  const hero = resolveSection(map, "hero", homeHero);

  return {
    hero: {
      ...hero,
      brand: normalizeCompanyBrandFa(hero.brand),
    },
    intro: resolveSection(map, "intro", homeIntro),
    stats: resolveItemsSection(map, "stats", homeStats),
    services: resolveItemsSection(map, "services", homeServices),
    projects: resolveItemsSection(map, "projects", homeProjects),
    whyItems: resolveItemsSection(map, "why", homeWhyItems),
    recruitment: resolveSection(map, "recruitment", homeRecruitment),
    news,
    faqPreview: resolveItemsSection(map, "faq", homeFaqPreview),
    finalCta: resolveSection(map, "cta", homeFinalCta),
    source,
  };
}
