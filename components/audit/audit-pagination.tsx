import Link from "next/link";

import type { AuditFeedFilters } from "@/lib/services/audit/feed";

type Props = {
  total: number;
  values: AuditFeedFilters;
};

function hrefFor(values: AuditFeedFilters, page: number): string {
  const query = new URLSearchParams();
  if (values.module) query.set("module", values.module);
  if (values.actorId) query.set("actorId", values.actorId);
  query.set("from", values.from);
  query.set("to", values.to);
  query.set("pageSize", String(values.pageSize));
  if (page > 1) query.set("page", String(page));
  return `/admin/audit?${query.toString()}`;
}

export function AuditPagination({ total, values }: Props) {
  if (total <= values.pageSize && values.page <= 1) return null;

  const totalPages = Math.max(1, Math.ceil(total / values.pageSize));
  const hasPrevious = values.page > 1;
  const hasNext = values.page < totalPages;
  const from = total === 0 ? 0 : (values.page - 1) * values.pageSize + 1;
  const to = Math.min(values.page * values.pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
      <p className="text-ink-soft" data-latin-nums="true">
        {from}–{to} از {total}
      </p>
      <div className="flex gap-2">
        {hasPrevious ? (
          <Link
            href={hrefFor(values, values.page - 1)}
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
            href={hrefFor(values, values.page + 1)}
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
