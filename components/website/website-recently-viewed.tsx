"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import {
  listRecentlyViewed,
  pushRecentlyViewed,
  type CxContentRef,
} from "@/lib/website/cx-storage";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener("kadoos-cx-recent", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("kadoos-cx-recent", handler);
  };
}

/**
 * Records a view and optionally renders the recently-viewed strip.
 */
export function WebsiteRecentlyViewedTracker({ item }: { item: CxContentRef }) {
  useEffect(() => {
    pushRecentlyViewed(item);
    window.dispatchEvent(new Event("kadoos-cx-recent"));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- track by stable id
  }, [item.id, item.href, item.title, item.kind]);
  return null;
}

const EMPTY_RECENT: CxContentRef[] = [];

export function WebsiteRecentlyViewedList({
  title = "بازدیدهای اخیر",
}: {
  title?: string;
}) {
  const items = useSyncExternalStore(
    subscribe,
    listRecentlyViewed,
    () => EMPTY_RECENT,
  );

  if (items.length === 0) return null;

  return (
    <section className="border border-ink/10 bg-paper-dim/30 p-4">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2">
        {items.slice(0, 8).map((row) => (
          <li key={row.id}>
            <Link
              href={row.href}
              className="text-sm text-blueprint underline-offset-2 hover:underline"
            >
              {row.title}
            </Link>
            <span className="ms-2 text-[10px] text-ink-soft">{row.kind}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
