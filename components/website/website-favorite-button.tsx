"use client";

import { useSyncExternalStore } from "react";

import {
  isFavorite,
  toggleFavorite,
  type CxContentRef,
} from "@/lib/website/cx-storage";
import { cn } from "@/lib/utils/cn";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener("kadoos-cx-fav", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("kadoos-cx-fav", handler);
  };
}

function emit() {
  window.dispatchEvent(new Event("kadoos-cx-fav"));
}

/**
 * Favorite / bookmark toggle — localStorage first-party only.
 */
export function WebsiteFavoriteButton({
  item,
  className,
}: {
  item: CxContentRef;
  className?: string;
}) {
  const active = useSyncExternalStore(
    subscribe,
    () => isFavorite(item.id),
    () => false,
  );

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      className={cn(
        "border px-2.5 py-1 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line",
        active
          ? "border-blueprint bg-blueprint/10 text-blueprint-deep"
          : "border-ink/25 text-ink-soft hover:border-ink/40",
        className,
      )}
      onClick={() => {
        toggleFavorite(item);
        emit();
      }}
    >
      {active ? "ذخیره‌شده" : "ذخیره"}
    </button>
  );
}
