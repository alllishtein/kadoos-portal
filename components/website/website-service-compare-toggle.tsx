"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

import {
  listCompareServiceSlugs,
  toggleCompareService,
} from "@/lib/website/cx-storage";
import { cn } from "@/lib/utils/cn";

const EMPTY_COMPARE: string[] = [];

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const h = () => cb();
  window.addEventListener("storage", h);
  window.addEventListener("kadoos-cx-compare", h);
  return () => {
    window.removeEventListener("storage", h);
    window.removeEventListener("kadoos-cx-compare", h);
  };
}

export function WebsiteServiceCompareToggle({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const selected = useSyncExternalStore(
    subscribe,
    listCompareServiceSlugs,
    () => EMPTY_COMPARE,
  );
  const isSelected = selected.includes(slug);
  const count = selected.length;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <button
        type="button"
        aria-pressed={isSelected}
        className={cn(
          "border px-2.5 py-1 text-xs",
          isSelected
            ? "border-blueprint bg-blueprint/10 text-blueprint-deep"
            : "border-ink/25 text-ink-soft",
        )}
        onClick={() => {
          toggleCompareService(slug);
          window.dispatchEvent(new Event("kadoos-cx-compare"));
        }}
      >
        {isSelected ? "حذف از مقایسه" : "افزودن به مقایسه"}
      </button>
      {count > 0 ? (
        <Link
          href={`/services/compare?ids=${selected.join(",")}`}
          className="text-xs text-blueprint underline"
          data-latin-nums="true"
        >
          مقایسه ({count}/3)
        </Link>
      ) : null}
    </div>
  );
}
