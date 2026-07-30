/**
 * Public portfolio resolver — CMS editorial projects.
 * NEVER reads ERP CRM Project rows.
 */

import {
  filterProjectsByCategory,
  getFeaturedProjects,
  projectCategories,
  projectStats,
  projectsCatalogIntro,
  projectsFeaturedIntro,
  projectsFinalCta,
  projectsHero,
  websiteProjects,
  type ProjectCategoryFilter,
  type ProjectCategoryId,
  type ProjectStatItem,
  type ProjectsHeroContent,
  type WebsiteProjectItem,
} from "@/lib/website/projects-content";
import {
  loadPublishedPage,
  resolveItemsSection,
  resolveSection,
  sectionMap,
} from "./resolve";

export type ProjectsContent = {
  hero: ProjectsHeroContent;
  categories: ProjectCategoryFilter[];
  stats: ProjectStatItem[];
  projects: WebsiteProjectItem[];
  featuredIntro: typeof projectsFeaturedIntro;
  catalogIntro: typeof projectsCatalogIntro;
  finalCta: typeof projectsFinalCta;
  source: "cms" | "static";
};

export async function getProjectsContent(): Promise<ProjectsContent> {
  const page = await loadPublishedPage("projects");
  const map = sectionMap(page);

  const projects = resolveItemsSection(map, "catalog", websiteProjects);

  return {
    hero: resolveSection(map, "hero", projectsHero),
    categories: resolveItemsSection(map, "categories", projectCategories),
    stats: resolveItemsSection(map, "stats", projectStats),
    projects,
    featuredIntro: resolveSection(map, "featured-intro", projectsFeaturedIntro),
    catalogIntro: resolveSection(map, "catalog-intro", projectsCatalogIntro),
    finalCta: resolveSection(map, "cta", projectsFinalCta),
    source: page ? "cms" : "static",
  };
}

export async function getPublicProjects(category: ProjectCategoryId = "all") {
  const content = await getProjectsContent();
  return {
    ...content,
    filtered: filterProjectsByCategory(content.projects, category),
    featured: getFeaturedProjects(content.projects),
  };
}

export async function getPublicProjectSlugs(): Promise<string[]> {
  const { projects } = await getProjectsContent();
  return projects.map((project) => project.slug);
}

export async function getPublicProjectBySlug(slug: string) {
  const { projects } = await getProjectsContent();
  return projects.find((project) => project.slug === slug) ?? null;
}
