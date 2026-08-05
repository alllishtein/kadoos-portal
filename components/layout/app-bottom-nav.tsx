"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

import { MessengerUnreadBadge } from "@/components/messenger/messenger-unread-badge";
import type { NavItem } from "@/lib/constants/app-nav";
import {
  getBottomNavSlots,
  getVisibleNavItems,
  type NavVisibilityContext,
} from "@/lib/nav/visible-nav-items";
import { cn } from "@/lib/utils/cn";

type Props = NavVisibilityContext & {
  messengerUnreadCount?: number;
  notificationUnreadCount?: number;
};

function NavIcon({ href, className }: { href: string; className?: string }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    "aria-hidden": true as const,
    className,
  };

  switch (href) {
    case "/dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="9" />
          <rect x="14" y="3" width="7" height="5" />
          <rect x="14" y="12" width="7" height="9" />
          <rect x="3" y="16" width="7" height="5" />
        </svg>
      );
    case "/tickets":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8M8 17h5" />
        </svg>
      );
    case "/messenger":
      return (
        <svg {...common}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "/notifications":
      return (
        <svg {...common}>
          <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </svg>
      );
    case "/profile":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
  }
}

function MoreIcon({ className }: { className?: string }) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      aria-hidden
      className={className}
    >
      <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function NotificationNavBadge({ initialCount }: { initialCount: number }) {
  const pathname = usePathname();
  const [count, setCount] = useState(initialCount);
  const [prev, setPrev] = useState(initialCount);

  if (initialCount !== prev) {
    setPrev(initialCount);
    setCount(initialCount);
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/notifications/unread-count", {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { count: number };
        if (!cancelled) {
          setCount((c) => (c === data.count ? c : data.count));
        }
      } catch {
        /* fail-open */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (count <= 0) return null;

  return (
    <span
      className="absolute -end-1 -top-0.5 flex h-4 min-w-4 items-center justify-center bg-signal px-0.5 font-mono text-[9px] text-paper"
      data-latin-nums="true"
      aria-label={`${count} اعلان خوانده‌نشده`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function shortLabel(item: NavItem): string {
  if (item.href === "/profile") return "پروفایل";
  if (item.href === "/notifications") return "اعلان‌ها";
  if (item.href === "/messenger") return "پیام‌رسان";
  if (item.href === "/tickets") return "تیکت‌ها";
  if (item.href === "/dashboard") return "داشبورد";
  return item.label;
}

/**
 * Mobile-only bottom bar (&lt; md). Primary slots from APP_NAV_ITEMS ACL;
 * "More" opens a sheet listing the full visible sidebar set (no second nav list).
 */
export function AppBottomNav({
  permissions,
  enabledFeatures,
  isSuperAdmin = false,
  websiteCmsAccess = false,
  messengerUnreadCount = 0,
  notificationUnreadCount = 0,
}: Props) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const titleId = useId();
  const ctx: NavVisibilityContext = {
    permissions,
    enabledFeatures,
    isSuperAdmin,
    websiteCmsAccess,
  };
  const slots = getBottomNavSlots(ctx);
  const allVisible = getVisibleNavItems(ctx);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMoreOpen(false);
  }

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav
        className={cn(
          "app-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-ink/20 bg-paper md:hidden",
        )}
        aria-label="ناوبری اصلی"
      >
        <ul className="mx-auto flex max-w-7xl items-stretch justify-around gap-0.5 px-1 pt-1">
          {slots.map((slot) => {
            if (slot.kind === "more") {
              const moreActive = moreOpen;
              return (
                <li key="more" className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setMoreOpen(true)}
                    className={cn(
                      "flex w-full flex-col items-center gap-0.5 px-1 py-1.5 text-[10px] transition-colors",
                      moreActive
                        ? "border-t-2 border-signal text-ink"
                        : "border-t-2 border-transparent text-ink-soft",
                    )}
                    aria-haspopup="dialog"
                    aria-expanded={moreOpen}
                  >
                    <MoreIcon />
                    <span>بیشتر</span>
                  </button>
                </li>
              );
            }

            const { item } = slot;
            const active = isActive(item.href);
            return (
              <li key={item.href} className="min-w-0 flex-1">
                <Link
                  href={item.href}
                  className={cn(
                    "relative flex w-full flex-col items-center gap-0.5 px-1 py-1.5 text-[10px] transition-colors",
                    active
                      ? "border-t-2 border-signal font-medium text-ink"
                      : "border-t-2 border-transparent text-ink-soft",
                  )}
                >
                  <span className="relative inline-flex">
                    <NavIcon href={item.href} />
                    {item.href === "/messenger" ? (
                      <span className="absolute -end-2 -top-1">
                        <MessengerUnreadBadge
                          initialCount={messengerUnreadCount}
                        />
                      </span>
                    ) : null}
                    {item.href === "/notifications" ? (
                      <NotificationNavBadge
                        initialCount={notificationUnreadCount}
                      />
                    ) : null}
                  </span>
                  <span className="max-w-full truncate">{shortLabel(item)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {moreOpen ? (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="بستن منو"
            onClick={() => setMoreOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-x-0 bottom-0 max-h-[min(75vh,32rem)] overflow-y-auto border-t border-ink/25 bg-paper shadow-[0_-8px_24px_color-mix(in_srgb,var(--ink)_12%,transparent)]"
            style={{ paddingBottom: "var(--safe-area-bottom)" }}
          >
            <div className="flex items-center justify-between border-b border-ink/15 px-4 py-3">
              <h2 id={titleId} className="text-sm font-bold text-ink">
                منوی فضای کاری
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="border border-ink/20 px-2 py-1 text-xs text-ink-soft hover:bg-paper-dim"
              >
                بستن
              </button>
            </div>
            <ul className="flex flex-col gap-0.5 p-2">
              {allVisible.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex items-center justify-between gap-2 border px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "border-ink/30 bg-paper-dim font-medium text-ink"
                          : "border-transparent text-ink-soft hover:border-ink/15 hover:bg-paper-dim/60",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.href === "/messenger" ? (
                          <MessengerUnreadBadge
                            initialCount={messengerUnreadCount}
                          />
                        ) : null}
                      </span>
                      <span
                        className="font-mono text-[10px]"
                        data-latin-nums="true"
                      >
                        {item.code}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
