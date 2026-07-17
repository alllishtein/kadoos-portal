import Link from "next/link";

type Props = {
  basePath: string;
  total: number;
  page: number;
  pageSize: number;
  params: Record<string, string | undefined>;
};

function hrefFor(
  basePath: string,
  params: Record<string, string | undefined>,
  page: number,
) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page" || key === "pageSize" || key === "create") continue;
    if (value != null && value !== "") q.set(key, value);
  }
  if (page > 1) q.set("page", String(page));
  if (params.pageSize) q.set("pageSize", params.pageSize);
  const qs = q.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function UsersPagination({
  basePath,
  total,
  page,
  pageSize,
  params,
}: Props) {
  if (total <= pageSize && page <= 1) return null;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
      <p className="text-ink-soft" data-latin-nums="true">
        {from}–{to} از {total}
      </p>
      <div className="flex gap-2">
        {hasPrev ? (
          <Link
            href={hrefFor(basePath, params, page - 1)}
            className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
          >
            قبلی
          </Link>
        ) : (
          <span className="border border-ink/10 px-3 py-1.5 text-ink-soft/50">
            قبلی
          </span>
        )}
        {hasNext ? (
          <Link
            href={hrefFor(basePath, params, page + 1)}
            className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
          >
            بعدی
          </Link>
        ) : (
          <span className="border border-ink/10 px-3 py-1.5 text-ink-soft/50">
            بعدی
          </span>
        )}
      </div>
    </div>
  );
}
