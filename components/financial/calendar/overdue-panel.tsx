import Link from "next/link";

import type { CheckCalendarEventView } from "./calendar-views";

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

const dateFmt = new Intl.DateTimeFormat("fa-IR");

type Props = {
  items: CheckCalendarEventView[];
};

export function CheckOverduePanel({ items }: Props) {
  return (
    <section className="border border-ink/20">
      <div className="flex items-center justify-between border-b border-ink/20 bg-signal/8 px-3 py-2">
        <h2 className="text-sm font-semibold">سررسید گذشته</h2>
        <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="px-3 py-5 text-sm text-ink-soft">
          چک سررسید گذشته‌ای نیست.
        </p>
      ) : (
        <div className="divide-y divide-ink/10">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="grid gap-1 px-3 py-3 hover:bg-paper-dim/40 md:grid-cols-[1fr_auto]"
            >
              <span className="text-sm">{item.title}</span>
              <span
                className="font-mono text-xs text-ink-soft"
                data-latin-nums="true"
              >
                {money(item.amount)} ·{" "}
                {dateFmt.format(new Date(item.checkDueDate))}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
