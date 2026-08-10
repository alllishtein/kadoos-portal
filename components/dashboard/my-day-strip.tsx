import Link from "next/link";

import type { MyDayItem, MyDaySnapshot } from "@/lib/services/dashboard/my-day";
import { cn } from "@/lib/utils/cn";

type MyDayStripProps = {
  snapshot: MyDaySnapshot;
};

type ColumnProps = {
  code: string;
  title: string;
  href: string;
  items: MyDayItem[];
  emptyLabel: string;
  accent: "tickets" | "visits" | "missions";
};

const ACCENT_BAR: Record<ColumnProps["accent"], string> = {
  tickets: "bg-signal",
  visits: "bg-line",
  missions: "bg-blueprint",
};

function MyDayColumn({
  code,
  title,
  href,
  items,
  emptyLabel,
  accent,
}: ColumnProps) {
  return (
    <section
      aria-labelledby={`my-day-${code}`}
      className="flex min-h-52 flex-col border border-ink/12 bg-paper"
    >
      <div className={cn("h-1 w-full", ACCENT_BAR[accent])} aria-hidden="true" />
      <div className="flex items-center justify-between gap-2 border-b border-ink/10 px-4 py-3">
        <div>
          <p
            className="font-mono text-[10px] tracking-wider text-ink-soft"
            data-latin-nums="true"
            aria-hidden="true"
          >
            {code}
          </p>
          <h3 id={`my-day-${code}`} className="text-sm font-semibold text-ink">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex min-w-6 items-center justify-center border border-ink/15 bg-paper-dim/50 px-1.5 py-0.5 font-mono text-[11px] text-ink"
            data-latin-nums="true"
          >
            {items.length}
          </span>
          <Link
            href={href}
            className="text-xs font-medium text-blueprint underline-offset-4 hover:underline"
          >
            همه
          </Link>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="flex flex-1 items-center px-4 py-6 text-xs text-ink-soft">
          {emptyLabel}
        </p>
      ) : (
        <ul className="flex flex-1 flex-col">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={cn(
                  "block border-b border-ink/10 px-4 py-3 transition-colors last:border-b-0 hover:bg-paper-dim/55",
                  "motion-reduce:transition-none",
                  item.tone === "warning" &&
                    "border-s-2 border-s-signal bg-signal/[0.04]",
                )}
              >
                <span className="block truncate text-sm font-medium text-ink">
                  {item.title}
                </span>
                {item.subtitle ? (
                  <span className="mt-0.5 block truncate text-xs text-ink-soft">
                    {item.subtitle}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function MyDayStrip({ snapshot }: MyDayStripProps) {
  const columns = [
    snapshot.sections.tickets
      ? {
          code: "MD-01",
          title: "تیکت‌های من",
          href: "/tickets",
          items: snapshot.assignedTickets,
          emptyLabel: "تیکت بازی به شما ارجاع نشده است.",
          accent: "tickets" as const,
        }
      : null,
    snapshot.sections.siteVisits
      ? {
          code: "MD-02",
          title: "بازدیدهای امروز",
          href: "/admin/site-visits",
          items: snapshot.todaySiteVisits,
          emptyLabel: "بازدیدی برای امروز در برنامه شما نیست.",
          accent: "visits" as const,
        }
      : null,
    snapshot.sections.missions
      ? {
          code: "MD-03",
          title: "مأموریت‌های عقب‌افتاده",
          href: "/admin/missions",
          items: snapshot.overdueMissions,
          emptyLabel: "مأموریت عقب‌افتاده‌ای ندارید.",
          accent: "missions" as const,
        }
      : null,
  ].filter((column): column is ColumnProps => column != null);

  const hasItems = columns.some((column) => column.items.length > 0);
  if (!hasItems) return null;

  return (
    <section
      aria-labelledby="my-day-heading"
      className="overflow-hidden border border-ink/15 border-s-[3px] border-s-blueprint bg-blueprint-deep text-paper"
    >
      <div className="flex flex-col gap-1 border-b border-paper/15 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-line">
            {"// MY DAY"}
          </p>
          <h2 id="my-day-heading" className="text-lg font-semibold text-paper">
            روز من
          </h2>
          <p className="mt-1 text-sm text-paper/70">
            کارهای فوری امروز: ارجاع‌ها، بازدیدها و مأموریت‌های عقب‌افتاده.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 bg-paper p-3 text-ink md:grid-cols-3">
        {columns.map((column) => (
          <MyDayColumn key={column.code} {...column} />
        ))}
      </div>
    </section>
  );
}
