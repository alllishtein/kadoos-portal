import Link from "next/link";

import type { WebsiteSearchDocument } from "@/lib/website/site-search";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteContainer } from "@/components/website/website-container";
import { cn } from "@/lib/utils/cn";

type WebsiteSiteSearchFormProps = {
  initialQuery?: string;
  className?: string;
};

/**
 * GET form → `/site-search?q=` (Server Component results; no ERP search).
 */
export function WebsiteSiteSearchForm({
  initialQuery = "",
  className,
}: WebsiteSiteSearchFormProps) {
  return (
    <form
      action="/site-search"
      method="get"
      role="search"
      className={cn("flex flex-col gap-3 sm:flex-row sm:items-stretch", className)}
    >
      <label htmlFor="site-search-q" className="sr-only">
        جستجوی محتوای وب‌سایت
      </label>
      <input
        id="site-search-q"
        name="q"
        type="search"
        defaultValue={initialQuery}
        placeholder="جستجو در وبلاگ، اخبار، خدمات، پروژه‌ها و FAQ…"
        autoComplete="off"
        className="h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
      />
      <button
        type="submit"
        className="h-11 shrink-0 rounded-[var(--radius-sm)] border border-blueprint bg-blueprint px-5 text-sm font-medium text-paper hover:bg-blueprint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
      >
        جستجو
      </button>
    </form>
  );
}

type WebsiteSiteSearchResultsProps = {
  query: string;
  items: WebsiteSearchDocument[];
  className?: string;
};

export function WebsiteSiteSearchResults({
  query,
  items,
  className,
}: WebsiteSiteSearchResultsProps) {
  if (!query) {
    return (
      <p className={cn("website-body text-ink-soft", className)}>
        عبارت جستجو را وارد کنید. جستجو فقط محتوای عمومی وب‌سایت را پوشش می‌دهد — نه پرتال داخلی.
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className={className}>
        <p className="website-body text-ink-soft">
          نتیجه‌ای برای «{query}» یافت نشد.
        </p>
        <p className="website-small mt-3 text-ink-soft">
          می‌توانید{" "}
          <Link href="/faq" className="text-blueprint underline-offset-2 hover:underline">
            پرسش‌های متداول
          </Link>{" "}
          یا{" "}
          <Link href="/contact" className="text-blueprint underline-offset-2 hover:underline">
            تماس با ما
          </Link>{" "}
          را امتحان کنید.
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <p className="website-caption text-ink-soft" aria-live="polite" data-latin-nums="true">
        {items.length} نتیجه برای «{query}»
      </p>
      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <WebsiteCard href={item.href} variant="interactive" className="block">
              <p className="website-eyebrow mb-2 text-line" data-latin-nums="true">
                {item.typeLabel}
              </p>
              <h2 className="website-h3 text-ink">{item.title}</h2>
              <p className="website-small mt-2 text-ink-soft">{item.summary}</p>
            </WebsiteCard>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Optional compact search strip for embedding in sections. */
export function WebsiteSiteSearchStrip({ className }: { className?: string }) {
  return (
    <WebsiteContainer className={cn("py-6", className)}>
      <WebsiteSiteSearchForm />
    </WebsiteContainer>
  );
}
