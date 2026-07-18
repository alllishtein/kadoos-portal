/**
 * Contact page resolver — CMS sections with static contact-content fallback.
 */

import {
  contactCards,
  contactFinalCta,
  contactHero,
  contactHours,
  contactMap,
  contactMethods,
  contactOffice,
  type ContactCardItem,
  type ContactHeroContent,
  type ContactHoursItem,
  type ContactMethodItem,
  type ContactOfficeInfo,
} from "@/lib/website/contact-content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type ContactContent = {
  hero: ContactHeroContent;
  office: ContactOfficeInfo;
  methods: ContactMethodItem[];
  /** Inquiry pathways / department-style contact cards */
  departments: ContactCardItem[];
  hours: ContactHoursItem[];
  map: typeof contactMap;
  finalCta: typeof contactFinalCta;
  source: "cms" | "static";
  locale: string;
};

export async function getContactContent(
  locale = "fa",
): Promise<ContactContent> {
  const page = await loadPublishedPage("contact", locale);
  const map = sectionMap(page);

  return {
    hero: resolveSection(map, "hero", contactHero),
    office: resolveSection(map, "office", contactOffice),
    methods: resolveItemsSection(map, "methods", contactMethods),
    departments: resolveItemsSection(map, "departments", contactCards),
    hours: resolveItemsSection(map, "hours", contactHours),
    map: resolveSection(map, "map", contactMap),
    finalCta: resolveSection(map, "cta", contactFinalCta),
    source: page ? "cms" : "static",
    locale,
  };
}
