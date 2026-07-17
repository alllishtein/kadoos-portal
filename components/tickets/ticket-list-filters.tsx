import Link from "next/link";

import type { TicketStatus } from "@prisma/client";

import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";
import { cn } from "@/lib/utils/cn";

const FILTERS: Array<{ value: "all" | TicketStatus; label: string }> = [
  { value: "all", label: "همه" },
  { value: "OPEN", label: TICKET_STATUS_LABELS_FA.OPEN },
  { value: "PENDING", label: TICKET_STATUS_LABELS_FA.PENDING },
  { value: "CLOSED", label: TICKET_STATUS_LABELS_FA.CLOSED },
];

type TicketListFiltersProps = {
  current: "all" | TicketStatus;
  q?: string;
};

export function TicketListFilters({ current, q }: TicketListFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-wrap gap-1">
        {FILTERS.map((filter) => {
          const href =
            filter.value === "all"
              ? q
                ? `/tickets?q=${encodeURIComponent(q)}`
                : "/tickets"
              : `/tickets?status=${filter.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          const active = current === filter.value;
          return (
            <Link
              key={filter.value}
              href={href}
              className={cn(
                "border px-3 py-1.5 text-sm transition-colors",
                active
                  ? "border-ink/40 bg-paper-dim font-medium text-ink"
                  : "border-ink/15 text-ink-soft hover:border-ink/30 hover:bg-paper-dim/50",
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      <form method="get" action="/tickets" className="flex gap-2">
        {current !== "all" ? (
          <input type="hidden" name="status" value={current} />
        ) : null}
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="موضوع، شماره، یا درخواست‌کننده…"
          className="h-9 w-full min-w-[12rem] rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink placeholder:text-ink-soft/70 focus-visible:outline-2 focus-visible:outline-line sm:w-56"
        />
        <button
          type="submit"
          className="h-9 border border-ink/30 bg-transparent px-3 text-sm text-ink hover:bg-paper-dim"
        >
          فیلتر
        </button>
      </form>
    </div>
  );
}
