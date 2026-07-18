/**
 * About page content resolver — CMS sections with static about-content fallback.
 */

import {
  aboutFinalCta,
  aboutHero,
  aboutManagement,
  aboutMilestones,
  aboutMissionVision,
  aboutPhilosophy,
  aboutStory,
  aboutTimeline,
  aboutValues,
  type AboutHeroContent,
  type AboutManagementContent,
  type AboutMilestoneItem,
  type AboutMissionVision,
  type AboutPhilosophyContent,
  type AboutStoryContent,
  type AboutTimelineItem,
  type AboutValueItem,
} from "@/lib/website/about-content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type AboutContent = {
  hero: AboutHeroContent;
  story: AboutStoryContent;
  timeline: AboutTimelineItem[];
  missionVision: AboutMissionVision;
  values: AboutValueItem[];
  philosophy: AboutPhilosophyContent;
  management: AboutManagementContent;
  milestones: AboutMilestoneItem[];
  finalCta: typeof aboutFinalCta;
  source: "cms" | "static";
};

export async function getAboutContent(): Promise<AboutContent> {
  const page = await loadPublishedPage("about");
  const map = sectionMap(page);

  return {
    hero: resolveSection(map, "hero", aboutHero),
    story: resolveSection(map, "story", aboutStory),
    timeline: resolveItemsSection(map, "timeline", aboutTimeline),
    missionVision: resolveSection(map, "mission-vision", aboutMissionVision),
    values: resolveItemsSection(map, "values", aboutValues),
    philosophy: resolveSection(map, "philosophy", aboutPhilosophy),
    management: resolveSection(map, "management", aboutManagement),
    milestones: resolveItemsSection(map, "milestones", aboutMilestones),
    finalCta: resolveSection(map, "cta", aboutFinalCta),
    source: page ? "cms" : "static",
  };
}
