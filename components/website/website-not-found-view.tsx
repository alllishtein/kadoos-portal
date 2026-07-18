import Link from "next/link";

/**
 * Branded marketing 404 surface.
 */
export function WebsiteNotFoundView() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
        {"// ERROR 404"}
      </p>
      <h1 className="text-2xl font-bold text-ink">صفحه پیدا نشد</h1>
      <p className="text-sm text-ink-soft">
        آدرس واردشده وجود ندارد یا منتقل شده است. از جستجو یا منوی اصلی استفاده
        کنید.
      </p>
      <div className="flex flex-wrap justify-center gap-3 text-sm">
        <Link
          href="/"
          className="border border-ink/25 bg-paper px-4 py-2 text-ink hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          خانه
        </Link>
        <Link
          href="/site-search"
          className="border border-ink/25 bg-paper px-4 py-2 text-ink hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          جستجو در سایت
        </Link>
        <Link
          href="/contact"
          className="border border-ink/25 bg-paper px-4 py-2 text-ink hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          تماس
        </Link>
      </div>
    </div>
  );
}
