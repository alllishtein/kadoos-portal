"use client";

/**
 * Root layout fatal error — must include html/body (Next.js requirement).
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#f7f7f5] text-[#1a1a1a] antialiased">
        <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="font-mono text-xs opacity-60" data-latin-nums="true">
            {"// GLOBAL ERROR"}
          </p>
          <h1 className="text-2xl font-bold">خطای بحرانی</h1>
          <p className="text-sm opacity-70">
            برنامه با خطای غیرمنتظره مواجه شد. لطفاً دوباره تلاش کنید.
          </p>
          {error.digest ? (
            <p className="font-mono text-xs opacity-50" data-latin-nums="true">
              {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="border border-current px-4 py-2 text-sm"
          >
            تلاش مجدد
          </button>
        </div>
      </body>
    </html>
  );
}
