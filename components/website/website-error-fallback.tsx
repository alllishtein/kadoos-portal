"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

type WebsiteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Marketing / app route error boundary UI (Persian, blueprint tone).
 */
export function WebsiteErrorFallback({ error, reset }: WebsiteErrorProps) {
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    console.error(
      JSON.stringify({
        scope: "website",
        level: "error",
        event: "route.error_boundary",
        message: error.message,
        digest: error.digest ?? null,
        ts: new Date().toISOString(),
      }),
    );
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
        {"// ERROR 500"}
      </p>
      <h1 className="text-2xl font-bold text-ink">خطای سرور</h1>
      <p className="text-sm text-ink-soft">
        مشکلی در نمایش این صفحه پیش آمد. می‌توانید دوباره تلاش کنید یا به صفحه
        اصلی بازگردید.
      </p>
      {error.digest ? (
        <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
          digest: {error.digest}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={reset}>
          تلاش مجدد
        </Button>
        <Link
          href="/"
          className="inline-flex h-11 items-center border border-transparent px-4 text-sm text-ink hover:bg-paper-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          بازگشت به خانه
        </Link>
      </div>
    </div>
  );
}
