"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { PublicAnnouncement } from "@/lib/services/website/announcements";
import {
  dismissBanner,
  isBannerDismissed,
} from "@/lib/website/cx-storage";
import { cn } from "@/lib/utils/cn";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => onStoreChange();
  window.addEventListener("kadoos-cx-banner", handler);
  return () => window.removeEventListener("kadoos-cx-banner", handler);
}

/**
 * Sticky CMS announcement banner with local dismiss (Sprint 15).
 */
export function WebsiteAnnouncementBanner({
  announcements,
}: {
  announcements: PublicAnnouncement[];
}) {
  const sticky = announcements.find((item) => item.isSticky) ?? announcements[0];
  const dismissed = useSyncExternalStore(
    subscribe,
    () => (sticky ? isBannerDismissed(sticky.id) : true),
    () => false,
  );

  if (!sticky || dismissed) return null;

  const toneClass =
    sticky.tone === "warn"
      ? "border-signal/40 bg-signal/10"
      : sticky.tone === "promo"
        ? "border-blueprint/40 bg-blueprint/10"
        : "border-ink/20 bg-paper-dim/60";

  return (
    <div
      role="region"
      aria-label="اعلان سایت"
      className={cn(
        "sticky top-0 z-40 border-b px-4 py-2 text-sm text-ink",
        toneClass,
      )}
    >
      <div className="mx-auto flex max-w-[var(--site-max)] flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{sticky.title}</p>
          {sticky.body ? (
            <p className="mt-0.5 text-xs text-ink-soft">{sticky.body}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {sticky.href ? (
            <Link
              href={sticky.href}
              className="border border-ink/25 bg-paper px-2.5 py-1 text-xs hover:border-ink/40"
              data-cta={sticky.ctaLabel ?? sticky.title}
            >
              {sticky.ctaLabel ?? "مشاهده"}
            </Link>
          ) : null}
          <button
            type="button"
            className="px-2 py-1 text-xs text-ink-soft hover:text-ink"
            aria-label="بستن اعلان"
            onClick={() => {
              dismissBanner(sticky.id);
              window.dispatchEvent(new Event("kadoos-cx-banner"));
            }}
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
}
