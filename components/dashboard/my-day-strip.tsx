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
};

function MyDayColumn({ code, title, href, items, emptyLabel }: ColumnProps) {
  return (
    <section
      aria-labelledby={`my-day-${code}`}
      className="flex min-h-48 flex-col border-b border-ink/20 md:border-b-0 md:border-e md:last:border-e-0"
    >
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
        <Link
          href={href}
          className="text-xs font-medium text-blueprint underline-offset-4 hover:underline"
        >
          همه
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="px-4 py-6 text-xs text-ink-soft">{emptyLabel}</p>
      ) : (
        <ul className="flex flex-1 flex-col">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={cn(
                  "block border-b border-ink/10 px-4 py-3 transition-colors last:border-b-0 hover:bg-paper-dim/55",
                  item.tone === "warning" && "border-s-2 border-s-signal",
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
        }
      : null,
    snapshot.sections.siteVisits
      ? {
          code: "MD-02",
          title: "بازدیدهای امروز",
          href: "/admin/site-visits",
          items: snapshot.todaySiteVisits,
          emptyLabel: "بازدیدی برای امروز در برنامه شما نیست.",
        }
      : null,
    snapshot.sections.missions
      ? {
          code: "MD-03",
          title: "مأموریت‌های عقب‌افتاده",
          href: "/admin/missions",
          items: snapshot.overdueMissions,
          emptyLabel: "مأموریت عقب‌افتاده‌ای ندارید.",
        }
      : null,
  ].filter((column): column is ColumnProps => column != null);

  const hasItems = columns.some((column) => column.items.length > 0);
  if (!hasItems) return null;

  return (
    <section aria-labelledby="my-day-heading" className="flex flex-col gap-3">
      <div>
        <p className="font-mono text-[10px] tracking-widest text-line">
          {"// MY DAY"}
        </p>
        <h2 id="my-day-heading" className="text-base font-semibold text-ink">
          روز من
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          کارهای فوری امروز: ارجاع‌ها، بازدیدها و مأموریت‌های عقب‌افتاده.
        </p>
      </div>
      <div className="grid grid-cols-1 border border-ink/20 md:grid-cols-3">
        {columns.map((column) => (
          <MyDayColumn key={column.code} {...column} />
        ))}
      </div>
    </section>
  );
}
