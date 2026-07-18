import { WebsiteButton } from "@/components/website/website-button";
import { WebsiteCard } from "@/components/website/website-card";
import type { WebsiteProjectItem } from "@/lib/website/projects-content";
import { cn } from "@/lib/utils/cn";

type WebsiteProjectCardProps = {
  project: WebsiteProjectItem;
  className?: string;
  /**
   * When true, wraps card in `/projects/[slug]` link.
   * Reserved for a later sprint — keep false for now.
   */
  linkToDetail?: boolean;
};

/**
 * Public portfolio project card — editorial only, not ERP Project.
 * Stores `slug` for future `/projects/[slug]` pages.
 */
export function WebsiteProjectCard({
  project,
  className,
  linkToDetail = false,
}: WebsiteProjectCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="website-eyebrow" data-latin-nums="true">
          {`// ${project.code}`}
        </p>
        <p className="website-caption shrink-0" data-latin-nums="true">
          {project.yearLabel}
        </p>
      </div>
      <h3 className="website-h3 mt-3 text-ink">{project.title}</h3>
      <p className="website-caption mt-1 text-line">
        {project.discipline}
        <span className="mx-2 text-ink/30" aria-hidden>
          ·
        </span>
        <span data-latin-nums="true">{project.location}</span>
      </p>
      <p className="website-small mt-3 flex-1 text-ink-soft">{project.summary}</p>
      <div className="mt-5">
        <WebsiteButton href={project.cta.href} variant="secondary" size="sm">
          {project.cta.label}
        </WebsiteButton>
      </div>
    </>
  );

  if (linkToDetail) {
    return (
      <WebsiteCard
        href={`/projects/${project.slug}`}
        variant="interactive"
        className={cn("flex h-full flex-col", className)}
      >
        {body}
      </WebsiteCard>
    );
  }

  return (
    <article
      className={cn("flex h-full flex-col", className)}
      data-project-slug={project.slug}
      data-project-category={project.category}
    >
      <WebsiteCard variant="outlined" className="flex h-full flex-col">
        {body}
      </WebsiteCard>
    </article>
  );
}
