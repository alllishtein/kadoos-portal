"use client";

import { useMemo, useState } from "react";

import { WebsiteProjectCard } from "@/components/website/website-project-card";
import {
  filterProjectsByCategory,
  type ProjectCategoryFilter,
  type ProjectCategoryId,
  type WebsiteProjectItem,
} from "@/lib/website/projects-content";
import { cn } from "@/lib/utils/cn";

type ProjectsFilterCatalogProps = {
  projects: WebsiteProjectItem[];
  categories: ProjectCategoryFilter[];
};

/**
 * Static portfolio filter UI — client-side only over editorial content.
 * Never queries ERP Projects.
 */
export function ProjectsFilterCatalog({
  projects,
  categories,
}: ProjectsFilterCatalogProps) {
  const [active, setActive] = useState<ProjectCategoryId>("all");

  const filtered = useMemo(
    () => filterProjectsByCategory(projects, active),
    [projects, active],
  );

  return (
    <div>
      <div
        role="group"
        aria-label="فیلتر حوزه پروژه"
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => {
          const isActive = category.id === active;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(category.id)}
              className={cn(
                "rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-medium transition-colors duration-[var(--motion-fast)]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line",
                isActive
                  ? "border-blueprint bg-blueprint text-paper"
                  : "border-ink/20 bg-paper text-ink hover:border-ink/40",
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <p className="website-caption mt-4 text-ink-soft" aria-live="polite">
        {filtered.length} پروژه در این دسته
      </p>

      {filtered.length === 0 ? (
        <p className="website-body mt-8 text-ink-soft">
          پروژه‌ای در این دسته ثبت نشده است.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((project) => (
            <WebsiteProjectCard key={project.slug} project={project} linkToDetail />
          ))}
        </div>
      )}
    </div>
  );
}
