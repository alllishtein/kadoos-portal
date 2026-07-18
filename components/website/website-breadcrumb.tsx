import Link from "next/link";

import { cn } from "@/lib/utils/cn";

import { WebsiteContainer } from "./website-container";

export type WebsiteBreadcrumbItem = {
  label: string;
  href?: string;
};

type WebsiteBreadcrumbProps = {
  items: WebsiteBreadcrumbItem[];
  /** Optional mono section code, e.g. SVC */
  code?: string;
  className?: string;
};

/**
 * Marketing breadcrumbs. Omit on Home.
 * Pattern: خانه / بخش / صفحه فعلی
 */
export function WebsiteBreadcrumb({ items, code, className }: WebsiteBreadcrumbProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="مسیر صفحه"
      className={cn("border-b border-ink/10 bg-paper-dim/50 py-3", className)}
    >
      <WebsiteContainer className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
        {code ? (
          <span className="website-eyebrow me-2 text-ink-soft" data-latin-nums="true">
            {code}
          </span>
        ) : null}
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-ink">
              خانه
            </Link>
          </li>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-2">
                <span aria-hidden className="text-ink/30">
                  /
                </span>
                {item.href && !isLast ? (
                  <Link href={item.href} className="hover:text-ink">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-ink" aria-current={isLast ? "page" : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </WebsiteContainer>
    </nav>
  );
}
