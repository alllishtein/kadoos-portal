import Link from "next/link";

type SearchPaginationProps = {
  total: number;
  page: number;
  pageSize: number;
  searchParams: Record<string, string | undefined>;
};

function pageHref(
  searchParams: Record<string, string | undefined>,
  page: number,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value && key !== "page") query.set(key, value);
  }
  if (page > 1) query.set("page", String(page));
  return `/search?${query.toString()}`;
}

export function SearchPagination({
  total,
  page,
  pageSize,
  searchParams,
}: SearchPaginationProps) {
  if (total <= pageSize && page <= 1) return null;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, total);

  return (
    <nav
      aria-label="صفحه‌بندی نتایج جستجو"
      className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm"
    >
      <p className="text-ink-soft" data-latin-nums="true">
        {from}–{to} از {total}
      </p>
      <div className="flex gap-2">
        {safePage > 1 ? (
          <Link
            href={pageHref(searchParams, safePage - 1)}
            className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
          >
            قبلی
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="border border-ink/10 px-3 py-1.5 text-ink-soft/50"
          >
            قبلی
          </span>
        )}
        {safePage < totalPages ? (
          <Link
            href={pageHref(searchParams, safePage + 1)}
            className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
          >
            بعدی
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="border border-ink/10 px-3 py-1.5 text-ink-soft/50"
          >
            بعدی
          </span>
        )}
      </div>
    </nav>
  );
}
