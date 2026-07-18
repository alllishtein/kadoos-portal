/**
 * Shared website content helpers — Sprint 5.
 * Pagination-ready utilities for CMS-backed lists later.
 */

export type PaginationResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
};

export function paginateItems<T>(
  items: readonly T[],
  page = 1,
  pageSize = 6,
): PaginationResult<T> {
  const safeSize = Math.max(1, pageSize);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;

  return {
    items: items.slice(start, start + safeSize) as T[],
    page: safePage,
    pageSize: safeSize,
    total,
    totalPages,
    hasPrevious: safePage > 1,
    hasNext: safePage < totalPages,
  };
}

export type WebsiteCoverPlaceholder = {
  label: string;
  code?: string;
};
