"use client";

import { useMemo, useState } from "react";

import {
  filterGalleryByCategory,
  type GalleryCategoryFilter,
  type GalleryCategoryId,
  type GalleryItem,
} from "@/lib/website/gallery-content";
import { cn } from "@/lib/utils/cn";

import { WebsiteImage } from "./website-image";

type GalleryGridProps = {
  items: GalleryItem[];
  categories: GalleryCategoryFilter[];
};

/**
 * Static engineering gallery with category filter.
 * Thumbnail placeholders until CMS public media is wired.
 */
export function GalleryGrid({ items, categories }: GalleryGridProps) {
  const [active, setActive] = useState<GalleryCategoryId>("all");

  const filtered = useMemo(
    () => filterGalleryByCategory(items, active),
    [items, active],
  );

  return (
    <div>
      <div role="group" aria-label="فیلتر دسته گالری" className="flex flex-wrap gap-2">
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
        {filtered.length} مورد در این دسته
      </p>

      {filtered.length === 0 ? (
        <p className="website-body mt-8 text-ink-soft">موردی در این دسته نیست.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.id} data-gallery-slug={item.slug}>
              <figure className="border border-ink/15 bg-paper">
                {item.imageUrl ? (
                  <div className="relative aspect-[4/3] w-full border-b border-ink/10">
                    <WebsiteImage
                      src={item.imageUrl}
                      alt={item.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div
                    className="flex aspect-[4/3] items-center justify-center border-b border-ink/10 bg-paper-dim"
                    role="img"
                    aria-label={item.alt}
                  >
                    <div className="text-center px-4">
                      <p className="website-eyebrow text-ink-soft" data-latin-nums="true">
                        {`// ${item.code}`}
                      </p>
                      <p className="website-caption mt-2 text-ink-soft">جای‌نگهدار تصویر</p>
                    </div>
                  </div>
                )}
                <figcaption className="p-4">
                  <h3 className="website-h3 text-ink">{item.title}</h3>
                  <p className="website-small mt-2 text-ink-soft">{item.caption}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
