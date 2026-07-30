import Link from "next/link";

import type { SearchEntityType, SearchHit } from "@/lib/services/search/dto";
import { cn } from "@/lib/utils/cn";

const ENTITY_LABELS_FA: Record<SearchEntityType, string> = {
  USER: "کاربر",
  COMPANY: "شرکت",
  PROJECT: "پروژه",
  TICKET: "تیکت",
  RECRUITMENT: "جذب",
  MISSION: "مأموریت",
  SITE_VISIT: "بازدید",
  EMPLOYEE: "پرسنل",
  PAYROLL_RUN: "حقوق",
  TRANSACTION: "مالی",
  AUDIT_EVENT: "حسابرسی",
};

type SearchItemProps = {
  hit: SearchHit;
  index?: number;
  selected?: boolean;
  onSelect?: (index: number) => void;
  onOpen?: (hit: SearchHit) => void;
  pinned?: boolean;
  onTogglePin?: (hit: SearchHit) => void;
};

export function SearchItem({
  hit,
  index,
  selected = false,
  onSelect,
  onOpen,
  pinned = false,
  onTogglePin,
}: SearchItemProps) {
  return (
    <div
      className={cn(
        "group flex items-start gap-2 border-b border-ink/10 px-3 py-3 transition-colors last:border-b-0",
        selected ? "bg-line/15" : "hover:bg-paper-dim/55",
      )}
    >
      <Link
        href={hit.href}
        role={index == null ? undefined : "option"}
        aria-selected={index == null ? undefined : selected}
        data-search-index={index}
        onMouseEnter={
          index == null || !onSelect ? undefined : () => onSelect(index)
        }
        onFocus={index == null || !onSelect ? undefined : () => onSelect(index)}
        onClick={(event) => {
          if (!onOpen) return;
          event.preventDefault();
          onOpen(hit);
        }}
        className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[auto_1fr_auto] sm:items-start"
      >
        <span className="w-fit border border-line/50 bg-line/10 px-2 py-0.5 text-[10px] font-medium text-blueprint">
          {ENTITY_LABELS_FA[hit.type]}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">
            {hit.title}
          </span>
          {hit.subtitle ? (
            <span className="mt-0.5 block truncate text-xs text-ink-soft">
              {hit.subtitle}
            </span>
          ) : null}
          {hit.description ? (
            <span className="mt-1 block line-clamp-2 text-xs leading-5 text-ink-soft/85">
              {hit.description}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="hidden pt-0.5 text-ink-soft transition-transform group-hover:-translate-x-0.5 sm:block"
        >
          ←
        </span>
      </Link>
      {onTogglePin ? (
        <button
          type="button"
          aria-label={pinned ? "حذف از سنجاق‌ها" : "سنجاق کردن"}
          aria-pressed={pinned}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onTogglePin(hit);
          }}
          className={cn(
            "shrink-0 px-1 text-sm",
            pinned ? "text-signal" : "text-ink-soft hover:text-ink",
          )}
        >
          {pinned ? "★" : "☆"}
        </button>
      ) : null}
    </div>
  );
}
