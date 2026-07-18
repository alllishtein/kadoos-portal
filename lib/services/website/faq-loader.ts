/**
 * FAQ page resolver — CMS categories/questions with static faq-content fallback.
 */

import {
  faqCategories,
  faqFinalCta,
  faqHero,
  type FaqCategory,
  type FaqHeroContent,
} from "@/lib/website/faq-content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type FaqContent = {
  hero: FaqHeroContent;
  categories: FaqCategory[];
  finalCta: typeof faqFinalCta;
  source: "cms" | "static";
  locale: string;
};

export async function getFaqContent(locale = "fa"): Promise<FaqContent> {
  const page = await loadPublishedPage("faq", locale);
  const map = sectionMap(page);

  return {
    hero: resolveSection(map, "hero", faqHero),
    categories: resolveItemsSection(map, "categories", faqCategories),
    finalCta: resolveSection(map, "cta", faqFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
