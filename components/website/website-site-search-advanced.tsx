"use client";

import { useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils/cn";
import { trackWebsiteEvent } from "@/components/website/website-analytics-beacon";

type SuggestResponse = {
  query: string;
  autocomplete: {
    id: string;
    title: string;
    href: string;
    typeLabel: string;
  }[];
  suggestions: string[];
  trending: { query: string; count: number }[];
};

/**
 * Advanced search form with autocomplete + trending (Sprint 15).
 */
export function WebsiteSiteSearchFormAdvanced({
  initialQuery = "",
  className,
}: {
  initialQuery?: string;
  className?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [bundle, setBundle] = useState<SuggestResponse | null>(null);
  const [pending, startTransition] = useTransition();
  const abortRef = useRef<AbortController | null>(null);

  const fetchSuggest = useCallback((q: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    startTransition(async () => {
      try {
        const res = await fetch(
          `/api/website/search/suggest?q=${encodeURIComponent(q)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as SuggestResponse;
        setBundle(data);
        setOpen(true);
      } catch {
        // aborted / network
      }
    });
  }, []);

  useEffect(() => {
    if (query.trim().length < 1) {
      // still load trending
      fetchSuggest("");
      return;
    }
    const t = setTimeout(() => fetchSuggest(query), 180);
    return () => clearTimeout(t);
  }, [query, fetchSuggest]);

  return (
    <div className={cn("relative", className)}>
      <form
        action="/site-search"
        method="get"
        role="search"
        className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
        onSubmit={() => {
          if (query.trim()) {
            trackWebsiteEvent({
              eventType: "search",
              path: "/site-search",
              label: query.trim().slice(0, 80),
            });
          }
          setOpen(false);
        }}
      >
        <label htmlFor="site-search-q-adv" className="sr-only">
          جستجوی محتوای وب‌سایت
        </label>
        <input
          id="site-search-q-adv"
          name="q"
          type="search"
          role="combobox"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="جستجو با پیشنهاد خودکار…"
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-ink/25 bg-paper px-3 text-sm text-ink placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-[var(--radius-sm)] border border-blueprint bg-blueprint px-5 text-sm font-medium text-paper hover:bg-blueprint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line"
        >
          جستجو
        </button>
      </form>

      {open && bundle ? (
        <div
          id={listId}
          className="absolute z-30 mt-2 w-full border border-ink/20 bg-paper shadow-sm"
          role="listbox"
        >
          {bundle.autocomplete.length > 0 ? (
            <ul className="max-h-64 overflow-auto py-1">
              {bundle.autocomplete.map((item) => (
                <li key={item.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-2 px-3 py-2 text-start text-sm hover:bg-paper-dim"
                    onClick={() => {
                      setOpen(false);
                      router.push(item.href);
                    }}
                  >
                    <span className="text-ink">{item.title}</span>
                    <span className="shrink-0 text-[10px] text-ink-soft">
                      {item.typeLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {bundle.suggestions.length > 0 ? (
            <div className="border-t border-ink/10 px-3 py-2">
              <p className="text-[10px] font-medium text-ink-soft">پیشنهادها</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {bundle.suggestions.slice(0, 6).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="border border-ink/15 px-2 py-0.5 text-xs text-ink hover:border-ink/30"
                    onClick={() => {
                      setQuery(s);
                      router.push(`/site-search?q=${encodeURIComponent(s)}`);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {bundle.trending.length > 0 ? (
            <div className="border-t border-ink/10 px-3 py-2">
              <p className="text-[10px] font-medium text-ink-soft">پرطرفدار</p>
              <ul className="mt-1 space-y-1">
                {bundle.trending.slice(0, 5).map((t) => (
                  <li key={t.query}>
                    <button
                      type="button"
                      className="text-xs text-blueprint underline-offset-2 hover:underline"
                      onClick={() => {
                        router.push(
                          `/site-search?q=${encodeURIComponent(t.query)}`,
                        );
                      }}
                    >
                      {t.query}{" "}
                      <span className="text-ink-soft" data-latin-nums="true">
                        ({t.count})
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {pending ? (
            <p className="px-3 py-2 text-xs text-ink-soft">در حال بارگذاری…</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
