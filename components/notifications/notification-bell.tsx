"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Props = {
  initialCount: number;
};

export function NotificationBell({ initialCount }: Props) {
  const pathname = usePathname();
  const [count, setCount] = useState(initialCount);
  const [prevInitialCount, setPrevInitialCount] = useState(initialCount);

  if (initialCount !== prevInitialCount) {
    setPrevInitialCount(initialCount);
    setCount(initialCount);
  }

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications/unread-count", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { count: number };
      setCount((current) => (current === data.count ? current : data.count));
    } catch {
      /* fail-open */
    }
  }, []);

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
          setCount((current) =>
            current === data.count ? current : data.count,
          );
        }
      } catch {
        /* fail-open */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onFocus = () => {
      void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  return (
    <Link
      href="/notifications"
      className="relative flex h-9 w-9 items-center justify-center border border-ink/20 text-ink hover:bg-paper-dim"
      title="اعلان‌ها"
      aria-label={
        count > 0 ? `اعلان‌ها، ${count} خوانده‌نشده` : "اعلان‌ها"
      }
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden
      >
        <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
        <path d="M10 19a2 2 0 0 0 4 0" />
      </svg>
      {count > 0 ? (
        <span
          className="absolute -start-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-signal px-1 font-mono text-[10px] text-paper"
          data-latin-nums="true"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
