import { ProjectsFilterCatalog } from "@/components/website/projects/projects-filter-catalog";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteProjectCard } from "@/components/website/website-project-card";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStatsGrid } from "@/components/website/website-stats-grid";
import { getProjectsContent } from "@/lib/services/website/projects-loader";
import { getFeaturedProjects } from "@/lib/website/projects-content";
import { buildBreadcrumbJsonLd } from "@/lib/website/seo";

/**
 * Public Projects portfolio — CMS editorial only (never ERP CRM Project).
 */
export async function ProjectsPageView() {
  const {
    hero: projectsHero,
    categories: projectCategories,
    stats: projectStats,
    projects: websiteProjects,
    featuredIntro: projectsFeaturedIntro,
    catalogIntro: projectsCatalogIntro,
    finalCta: projectsFinalCta,
  } = await getProjectsContent();
  const featured = getFeaturedProjects(websiteProjects);

  return (
    <>
      <WebsiteJsonLd
        data={buildBreadcrumbJsonLd([{ name: "پروژه‌ها", path: "/projects" }])}
      />
      <WebsiteBreadcrumb code="PRJ" items={[{ label: "پروژه‌ها" }]} />

      <WebsiteHero
        eyebrow={projectsHero.eyebrow}
        title={projectsHero.title}
        description={projectsHero.description}
        ctas={[
          {
            href: projectsHero.primaryCta.href,
            label: projectsHero.primaryCta.label,
            variant: "primary",
          },
          {
            href: projectsHero.secondaryCta.href,
            label: projectsHero.secondaryCta.label,
            variant: "secondary",
          },
        ]}
      />

      <WebsiteSection
        eyebrow="// METRICS"
        title="در یک نگاه"
        description="شاخص‌های تحریریه‌ای پورتفولیو عمومی — نه داشبورد پروژه‌های پرتال."
        tone="blueprint-animated"
      >
        <WebsiteStatsGrid items={projectStats} columns={4} />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={projectsFeaturedIntro.eyebrow}
        title={projectsFeaturedIntro.title}
        description={projectsFeaturedIntro.description}
        tone="paper"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {featured.map((project) => (
            <WebsiteProjectCard key={project.slug} project={project} linkToDetail />
          ))}
        </div>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// CATEGORIES"
        title="حوزه‌های پروژه"
        description="دسته‌بندی تحریریه‌ای برای مرور سریع نمونه‌کارها."
        tone="paper-dim"
      >
        <ul className="flex flex-wrap gap-3">
          {projectCategories
            .filter((category) => category.id !== "all")
            .map((category) => (
              <li
                key={category.id}
                className="border border-ink/15 bg-paper px-4 py-2"
              >
                <span className="website-small font-medium text-ink">
                  {category.label}
                </span>
                <span
                  className="website-eyebrow ms-3 text-ink-soft"
                  data-latin-nums="true"
                >
                  {category.id.toUpperCase()}
                </span>
              </li>
            ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow={projectsCatalogIntro.eyebrow}
        title={projectsCatalogIntro.title}
        description={projectsCatalogIntro.description}
        tone="paper"
      >
        <ProjectsFilterCatalog
          projects={websiteProjects}
          categories={projectCategories}
        />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={projectsFinalCta.eyebrow}
        title={projectsFinalCta.title}
        description={projectsFinalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...projectsFinalCta.ctas]} />
      </WebsiteSection>
    </>
  );
}
