import Link from "next/link";

type Props = {
  basePath: string;
  total: number;
  skip: number;
  take: number;
  /** Current filter query params (without skip). */
  params: Record<string, string | undefined>;
};

function hrefFor(
  basePath: string,
  params: Record<string, string | undefined>,
  skip: number,
) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "skip" || key === "take") continue;
    if (value != null && value !== "") q.set(key, value);
  }
  if (skip > 0) q.set("skip", String(skip));
  const qs = q.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function ListPagination({
  basePath,
  total,
  skip,
  take,
  params,
}: Props) {
  if (total <= take && skip === 0) return null;

  const prevSkip = Math.max(0, skip - take);
  const nextSkip = skip + take;
  const hasPrev = skip > 0;
  const hasNext = nextSkip < total;
  const from = total === 0 ? 0 : skip + 1;
  const to = Math.min(skip + take, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-sm">
      <p className="text-ink-soft" data-latin-nums="true">
        {from}–{to} از {total}
      </p>
      <div className="flex gap-2">
        {hasPrev ? (
          <Link
            href={hrefFor(basePath, params, prevSkip)}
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
            href={hrefFor(basePath, params, nextSkip)}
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
