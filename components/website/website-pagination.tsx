import Link from "next/link";

import type { PaginationResult } from "@/lib/website/pagination";
import { cn } from "@/lib/utils/cn";

type WebsitePaginationProps = {
  pagination: Pick<
    PaginationResult<unknown>,
    "page" | "totalPages" | "hasPrevious" | "hasNext"
  >;
  /** Base path without query, e.g. `/blog` */
  hrefBase: string;
  className?: string;
};

function pageHref(base: string, page: number): string {
  if (page <= 1) {
    return base;
  }
  return `${base}?page=${page}`;
}

/**
 * Pagination-ready controls for content indexes (CMS lists later).
 */
export function WebsitePagination({
  pagination,
  hrefBase,
  className,
}: WebsitePaginationProps) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="صفحه‌بندی"
      className={cn("mt-10 flex flex-wrap items-center justify-between gap-3", className)}
    >
      {pagination.hasPrevious ? (
        <Link
          href={pageHref(hrefBase, pagination.page - 1)}
          className="website-small border border-ink/20 px-3 py-2 text-ink hover:border-ink/40"
          rel="prev"
        >
          صفحهٔ قبل
        </Link>
      ) : (
        <span className="website-small px-3 py-2 text-ink-soft">صفحهٔ قبل</span>
      )}

      <p className="website-caption text-ink-soft" data-latin-nums="true">
        صفحه {pagination.page} از {pagination.totalPages}
      </p>

      {pagination.hasNext ? (
        <Link
          href={pageHref(hrefBase, pagination.page + 1)}
          className="website-small border border-ink/20 px-3 py-2 text-ink hover:border-ink/40"
          rel="next"
        >
          صفحهٔ بعد
        </Link>
      ) : (
        <span className="website-small px-3 py-2 text-ink-soft">صفحهٔ بعد</span>
      )}
    </nav>
  );
}
