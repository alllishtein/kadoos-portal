"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Props = {
  initialCount: number;
};

export function MessengerUnreadBadge({ initialCount }: Props) {
  const pathname = usePathname();
  const [count, setCount] = useState(initialCount);
  const [prevInitialCount, setPrevInitialCount] = useState(initialCount);

  if (initialCount !== prevInitialCount) {
    setPrevInitialCount(initialCount);
    setCount(initialCount);
  }

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/messenger/unread-count", {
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
        const res = await fetch("/api/messenger/unread-count", {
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

  if (count <= 0) return null;

  return (
    <span
      className="flex h-4 min-w-4 items-center justify-center bg-signal px-1 font-mono text-[10px] text-paper"
      data-latin-nums="true"
      aria-label={`${count} پیام خوانده‌نشده`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
