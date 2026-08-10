import { WebsiteBreadcrumb } from "@/components/website/website-breadcrumb";
import { WebsiteCtaGroup } from "@/components/website/website-hero";
import { WebsiteContainer } from "@/components/website/website-container";
import { WebsiteJsonLd } from "@/components/website/website-json-ld";
import { WebsiteRecommendationsGrid } from "@/components/website/website-recommendations-grid";
import { WebsiteSection } from "@/components/website/website-section";
import { WebsiteStickyCta } from "@/components/website/website-sticky-cta";
import { getSmartRecommendations } from "@/lib/services/website/recommendations";
import {
  projectCategories,
  type WebsiteProjectItem,
} from "@/lib/website/projects-content";
import { buildBreadcrumbJsonLd, buildProjectJsonLd } from "@/lib/website/seo";

type ProjectDetailViewProps = {
  project: WebsiteProjectItem;
  finalCta: {
    eyebrow: string;
    title: string;
    description: string;
    ctas: ReadonlyArray<{
      href: string;
      label: string;
      variant: "primary" | "secondary";
    }>;
  };
};

function categoryLabel(project: WebsiteProjectItem) {
  return (
    projectCategories.find((category) => category.id === project.category)
      ?.label ?? project.category
  );
}

export async function ProjectDetailView({ project, finalCta }: ProjectDetailViewProps) {
  const recommendations = await getSmartRecommendations({
    excludeSlugs: [project.slug],
    limit: 3,
  });

  return (
    <>
      <WebsiteJsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "پروژه‌ها", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
          buildProjectJsonLd({
            name: project.title,
            description: project.summary,
            path: `/projects/${project.slug}`,
            locationName: project.location,
            // No cover media on portfolio items yet; yearLabel is Jalali display-only.
          }),
        ]}
      />

      <WebsiteBreadcrumb
        code="PRJ"
        items={[
          { label: "پروژه‌ها", href: "/projects" },
          { label: project.title },
        ]}
      />

      <header className="border-b border-ink/10 bg-paper">
        <WebsiteContainer className="py-12 sm:py-16">
          <p className="website-eyebrow mb-3 text-line" data-latin-nums="true">
            {`// ${project.code}`}
          </p>
          <h1 className="website-h1 max-w-[var(--content-max)] text-ink">
            {project.title}
          </h1>
          <p className="website-caption mt-3 text-line">
            {project.discipline}
            <span className="mx-2 text-ink/30" aria-hidden>
              ·
            </span>
            <span data-latin-nums="true">{project.location}</span>
            <span className="mx-2 text-ink/30" aria-hidden>
              ·
            </span>
            <span data-latin-nums="true">{project.yearLabel}</span>
          </p>
          <p className="website-body mt-4 max-w-[var(--content-max)] text-ink-soft">
            {project.summary}
          </p>
        </WebsiteContainer>
      </header>

      <WebsiteSection
        eyebrow="// OVERVIEW"
        title="خلاصه پروژه"
        description="اطلاعات تحریریه‌ای پورتفولیو عمومی — مستقل از پروژه‌های عملیاتی پرتال."
        tone="paper"
      >
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="border border-ink/15 bg-paper p-4">
            <dt className="website-caption text-ink-soft">حوزه</dt>
            <dd className="website-body mt-1 text-ink">{categoryLabel(project)}</dd>
          </div>
          <div className="border border-ink/15 bg-paper p-4">
            <dt className="website-caption text-ink-soft">رشته / نقش</dt>
            <dd className="website-body mt-1 text-ink">{project.discipline}</dd>
          </div>
          <div className="border border-ink/15 bg-paper p-4">
            <dt className="website-caption text-ink-soft">موقعیت</dt>
            <dd className="website-body mt-1 text-ink" data-latin-nums="true">
              {project.location}
            </dd>
          </div>
          <div className="border border-ink/15 bg-paper p-4">
            <dt className="website-caption text-ink-soft">سال</dt>
            <dd className="website-body mt-1 text-ink" data-latin-nums="true">
              {project.yearLabel}
            </dd>
          </div>
        </dl>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// OUTCOMES"
        title="دستاوردها"
        description="نتیجه‌های قابل اشتراک‌گذاری در سطح عمومی."
        tone="paper-dim"
      >
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            "هماهنگی مهندسی و اجرا در محدوده توافق‌شده",
            "گزارش‌دهی منظم و شفاف به کارفرما",
            "تحویل مستندات و درس‌آموخته پروژه",
          ].map((item) => (
            <li
              key={item}
              className="border border-ink/15 bg-paper px-4 py-4 text-sm text-ink"
            >
              {item}
            </li>
          ))}
        </ul>
      </WebsiteSection>

      <WebsiteSection
        eyebrow="// RELATED"
        title="مرتبط"
        description="خدمات و مطالب مکمل برای پروژه‌های مشابه."
        tone="paper"
      >
        <WebsiteRecommendationsGrid data={recommendations} />
      </WebsiteSection>

      <WebsiteSection
        eyebrow={finalCta.eyebrow}
        title={finalCta.title}
        description={finalCta.description}
        tone="blueprint-animated"
        size="lg"
      >
        <WebsiteCtaGroup surface="dark" items={[...finalCta.ctas]} />
      </WebsiteSection>

      <WebsiteStickyCta
        primaryLabel={project.cta.label}
        primaryHref={project.cta.href}
      />
    </>
  );
}
