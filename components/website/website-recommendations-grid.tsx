import Link from "next/link";

import type { RecommendationBundle } from "@/lib/services/website/recommendations";

/**
 * Server-rendered recommendation grid (Sprint 15).
 */
export function WebsiteRecommendationsGrid({
  data,
  title = "پیشنهادهای مرتبط",
}: {
  data: RecommendationBundle;
  title?: string;
}) {
  const sections = [
    { key: "blog", label: "وبلاگ", items: data.blog },
    { key: "news", label: "اخبار", items: data.news },
    { key: "services", label: "خدمات", items: data.services },
    { key: "projects", label: "پروژه‌ها", items: data.projects },
  ] as const;

  return (
    <section className="border border-ink/10 bg-paper p-4">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <div key={section.key}>
            <h3 className="text-xs font-medium text-ink-soft">{section.label}</h3>
            <ul className="mt-2 space-y-2">
              {section.items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="text-sm text-blueprint underline-offset-2 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-ink-soft line-clamp-2">
                    {item.summary}
                  </p>
                </li>
              ))}
              {section.items.length === 0 ? (
                <li className="text-xs text-ink-soft">موردی نیست.</li>
              ) : null}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
