import { ProjectsFilterCatalog } from "@/components/website/projects/projects-filter-catalog";
import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteHero } from "@/components/website/website-hero";
import { WebsiteProjectCard } from "@/components/website/website-project-card";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStatsGrid } from "@/components/website/website-stats-grid";
import {
  getFeaturedProjects,
  projectCategories,
  projectsCatalogIntro,
  projectsFeaturedIntro,
  projectsFinalCta,
  projectsHero,
  projectStats,
  websiteProjects,
} from "@/lib/website/projects-content";

/**
 * Public Projects portfolio (Sprint 3).
 * Editorial static content only — never ERP CRM Project.
 * Content from `lib/website/projects-content` — CMS-ready; no `/projects/[slug]` yet.
 */
export function ProjectsPageView() {
  const featured = getFeaturedProjects(websiteProjects);

  return (
    <>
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
            <WebsiteProjectCard key={project.slug} project={project} />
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
