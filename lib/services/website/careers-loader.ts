/**
 * Careers page resolver — CMS sections with static careers-content fallback.
 */

import {
  careersBenefits,
  careersCulture,
  careersFinalCta,
  careersHero,
  careersProcess,
  careersWhy,
  type CareersHeroContent,
} from "@/lib/website/careers-content";
import {
  loadPublishedPage,
  resolveSection,
  sectionMap,
} from "./resolve";

export type CareersContent = {
  hero: CareersHeroContent;
  why: typeof careersWhy;
  culture: typeof careersCulture;
  benefits: typeof careersBenefits;
  process: typeof careersProcess;
  finalCta: typeof careersFinalCta;
  source: "cms" | "static";
  locale: string;
};

export async function getCareersContent(
  locale = "fa",
): Promise<CareersContent> {
  const page = await loadPublishedPage("careers", locale);
  const map = sectionMap(page);

  return {
    hero: resolveSection(map, "hero", careersHero),
    why: resolveSection(map, "intro", careersWhy),
    culture: resolveSection(map, "culture", careersCulture),
    benefits: resolveSection(map, "benefits", careersBenefits),
    process: resolveSection(map, "process", careersProcess),
    finalCta: resolveSection(map, "cta", careersFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
