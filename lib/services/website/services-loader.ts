/**
 * Services catalogue resolver — CMS-managed, editorial only.
 */

import {
  servicesFinalCta,
  servicesHero,
  servicesIntro,
  servicesMethod,
  websiteServices,
  type ServicesHeroContent,
  type WebsiteServiceItem,
} from "@/lib/website/services-content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type ServicesContent = {
  hero: ServicesHeroContent;
  intro: typeof servicesIntro;
  services: WebsiteServiceItem[];
  method: typeof servicesMethod;
  finalCta: typeof servicesFinalCta;
  source: "cms" | "static";
};

export async function getServicesContent(): Promise<ServicesContent> {
  const page = await loadPublishedPage("services");
  const map = sectionMap(page);

  return {
    hero: resolveSection(map, "hero", servicesHero),
    intro: resolveSection(map, "intro", servicesIntro),
    services: resolveItemsSection(map, "catalog", websiteServices),
    method: resolveSection(map, "method", servicesMethod),
    finalCta: resolveSection(map, "cta", servicesFinalCta),
    source: page ? "cms" : "static",
  };
}

export async function getPublicServiceSlugs(): Promise<string[]> {
  const { services } = await getServicesContent();
  return services.map((service) => service.slug);
}

export async function getPublicServiceBySlug(slug: string) {
  const content = await getServicesContent();
  const service = content.services.find((item) => item.slug === slug) ?? null;
  if (!service) return null;
  return { ...content, service };
}
