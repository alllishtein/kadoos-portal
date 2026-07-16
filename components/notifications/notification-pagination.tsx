import Link from "next/link";

type Props = {
  basePath: string;
  total: number;
  page: number;
  pageSize: number;
  status: string;
};

export function NotificationPagination({
  basePath,
  total,
  page,
  pageSize,
  status,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize && page <= 1) return null;

  function href(p: number) {
    const q = new URLSearchParams();
    if (status && status !== "all") q.set("status", status);
    if (p > 1) q.set("page", String(p));
    if (pageSize !== 20) q.set("pageSize", String(pageSize));
    const qs = q.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
      <p className="text-ink-soft" data-latin-nums="true">
        {from}–{to} از {total}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            className="border border-ink/25 px-3 py-1.5 hover:bg-paper-dim"
          >
            قبلی
          </Link>
        ) : (
          <span className="border border-ink/10 px-3 py-1.5 text-ink-soft/50">
            قبلی
          </span>
        )}
        {page < totalPages ? (
          <Link
            href={href(page + 1)}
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
