import Link from "next/link";

import type { TicketPriority, TicketStatus } from "@prisma/client";

import {
  TICKET_PRIORITY_LABELS_FA,
  TICKET_STATUS_LABELS_FA,
} from "@/lib/constants/tickets";
import { cn } from "@/lib/utils/cn";

const STATUS_FILTERS: Array<{ value: "all" | TicketStatus; label: string }> = [
  { value: "all", label: "همه" },
  { value: "OPEN", label: TICKET_STATUS_LABELS_FA.OPEN },
  { value: "PENDING", label: TICKET_STATUS_LABELS_FA.PENDING },
  { value: "CLOSED", label: TICKET_STATUS_LABELS_FA.CLOSED },
];

const PRIORITY_FILTERS: Array<{ value: "all" | TicketPriority; label: string }> =
  [
    { value: "all", label: "همه اولویت‌ها" },
    { value: "URGENT", label: TICKET_PRIORITY_LABELS_FA.URGENT },
    { value: "HIGH", label: TICKET_PRIORITY_LABELS_FA.HIGH },
    { value: "NORMAL", label: TICKET_PRIORITY_LABELS_FA.NORMAL },
    { value: "LOW", label: TICKET_PRIORITY_LABELS_FA.LOW },
  ];

const SORT_FILTERS: Array<{
  value: "created" | "due" | "priority";
  label: string;
}> = [
  { value: "created", label: "جدیدترین" },
  { value: "due", label: "نزدیک‌ترین موعد" },
  { value: "priority", label: "بالاترین اولویت" },
];

type TicketListFiltersProps = {
  current: "all" | TicketStatus;
  priority?: "all" | TicketPriority;
  sort?: "created" | "due" | "priority";
  q?: string;
};

function buildHref(
  current: TicketListFiltersProps["current"],
  priority: TicketListFiltersProps["priority"],
  sort: TicketListFiltersProps["sort"],
  q?: string,
  overrides?: Partial<{
    status: TicketListFiltersProps["current"];
    priority: TicketListFiltersProps["priority"];
    sort: TicketListFiltersProps["sort"];
  }>,
) {
  const params = new URLSearchParams();
  const status = overrides?.status ?? current;
  const nextPriority = overrides?.priority ?? priority;
  const nextSort = overrides?.sort ?? sort;
  if (status !== "all") params.set("status", status);
  if (nextPriority && nextPriority !== "all") params.set("priority", nextPriority);
  if (nextSort && nextSort !== "created") params.set("sort", nextSort);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/tickets?${query}` : "/tickets";
}

export function TicketListFilters({
  current,
  priority = "all",
  sort = "created",
  q,
}: TicketListFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1">
        {STATUS_FILTERS.map((filter) => {
          const href = buildHref(current, priority, sort, q, {
            status: filter.value,
          });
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap gap-1">
          {PRIORITY_FILTERS.map((filter) => {
            const href = buildHref(current, priority, sort, q, {
              priority: filter.value,
            });
            const active = priority === filter.value;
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

        <div className="flex flex-wrap gap-1">
          {SORT_FILTERS.map((filter) => {
            const href = buildHref(current, priority, sort, q, {
              sort: filter.value,
            });
            const active = sort === filter.value;
            return (
              <Link
                key={filter.value}
                href={href}
                className={cn(
                  "border px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "border-blueprint/40 bg-paper-dim font-medium text-blueprint"
                    : "border-ink/15 text-ink-soft hover:border-ink/30 hover:bg-paper-dim/50",
                )}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>
      </div>

      <form method="get" action="/tickets" className="flex gap-2">
        {current !== "all" ? (
          <input type="hidden" name="status" value={current} />
        ) : null}
        {priority !== "all" ? (
          <input type="hidden" name="priority" value={priority} />
        ) : null}
        {sort !== "created" ? <input type="hidden" name="sort" value={sort} /> : null}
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
