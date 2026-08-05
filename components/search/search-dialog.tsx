"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Dialog } from "@/components/ui/dialog";
import { useSearchHistory } from "@/hooks/use-search-history";
import { hitKey } from "@/lib/search/client-store";
import type { SearchHit, SearchResponse } from "@/lib/services/search/dto";

import { KeyboardShortcuts } from "./keyboard-shortcuts";
import { SearchInput } from "./search-input";
import {
  orderedSearchResults,
  SearchResults,
} from "./search-results";

const DEBOUNCE_MS = 250;
/** Match `--motion-med` so focus does not fight the sheet slide-up. */
const SHEET_FOCUS_DELAY_MS = 320;
const pendingRequests = new Map<string, Promise<SearchResponse>>();

function requestSearch(url: string): Promise<SearchResponse> {
  const pending = pendingRequests.get(url);
  if (pending) return pending;

  const request = fetch(url, { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) throw new Error("SEARCH_REQUEST_FAILED");
      return (await response.json()) as SearchResponse;
    })
    .finally(() => pendingRequests.delete(url));
  pendingRequests.set(url, request);
  return request;
}

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const requestSequence = useRef(0);
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 768px)").matches
      : true,
  );
  const { pinned, recent, rememberHit, togglePin } = useSearchHistory();

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length >= 2;
  const hits = useMemo(() => response?.results ?? [], [response]);

  const pinnedKeys = useMemo(
    () => new Set(pinned.map((hit) => hitKey(hit))),
    [pinned],
  );

  const recentWithoutPinned = useMemo(
    () => recent.filter((hit) => !pinnedKeys.has(hitKey(hit))),
    [recent, pinnedKeys],
  );

  const orderedHits = useMemo(() => {
    if (isSearching) return orderedSearchResults(hits);
    return [...pinned, ...recentWithoutPinned];
  }, [isSearching, hits, pinned, recentWithoutPinned]);

  // Reset keyboard selection when the visible list identity changes.
  const selectionResetKey = open
    ? `${pinned.length}:${recentWithoutPinned.length}:${isSearching}`
    : null;
  const [prevSelectionResetKey, setPrevSelectionResetKey] =
    useState(selectionResetKey);
  if (selectionResetKey !== prevSelectionResetKey) {
    setPrevSelectionResetKey(selectionResetKey);
    if (open) setSelectedIndex(0);
  }

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const delay = isDesktop ? 0 : SHEET_FOCUS_DELAY_MS;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, delay);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isDesktop]);

  useEffect(() => {
    if (!open || !isSearching) return;

    const sequence = ++requestSequence.current;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const url = `/api/search?q=${encodeURIComponent(trimmedQuery)}&limit=20`;
        const result = await requestSearch(url);
        if (sequence !== requestSequence.current) return;
        setResponse(result);
        setSelectedIndex(0);
      } catch {
        if (sequence !== requestSequence.current) return;
        setResponse(null);
        setFailed(true);
      } finally {
        if (sequence === requestSequence.current) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [open, isSearching, trimmedQuery]);

  useEffect(() => {
    if (!open) return;
    const selected = document.querySelector<HTMLElement>(
      `[data-search-index="${selectedIndex}"]`,
    );
    selected?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIndex]);

  if (!open) return null;

  function handleQueryChange(value: string) {
    requestSequence.current += 1;
    setQuery(value);
    setSelectedIndex(0);
    setFailed(false);
    if (value.trim().length < 2) {
      setResponse(null);
      setLoading(false);
    }
  }

  function navigateToHit(hit: SearchHit) {
    rememberHit(hit);
    onClose();
    router.push(hit.href);
  }

  function openSelected() {
    const selected = orderedHits[selectedIndex];
    if (!selected) return;
    navigateToHit(selected);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown" && orderedHits.length > 0) {
      event.preventDefault();
      setSelectedIndex((current) => (current + 1) % orderedHits.length);
      return;
    }
    if (event.key === "ArrowUp" && orderedHits.length > 0) {
      event.preventDefault();
      setSelectedIndex(
        (current) => (current - 1 + orderedHits.length) % orderedHits.length,
      );
      return;
    }
    if (
      event.key === "Enter" &&
      !event.nativeEvent.isComposing &&
      orderedHits.length > 0
    ) {
      event.preventDefault();
      openSelected();
    }
  }

  const allResultsHref = `/search?q=${encodeURIComponent(trimmedQuery)}`;

  const resultsBody = failed ? (
    <div role="alert" className="px-4 py-10 text-center">
      <p className="text-sm font-medium text-signal">جستجو انجام نشد</p>
      <p className="mt-1 text-xs text-ink-soft">دوباره تلاش کنید.</p>
    </div>
  ) : (
    <SearchResults
      hits={hits}
      query={query}
      loading={loading}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onOpen={navigateToHit}
      pinned={pinned}
      recent={recentWithoutPinned}
      pinnedKeys={pinnedKeys}
      onTogglePin={togglePin}
    />
  );

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="بستن جستجو"
      className="flex h-8 w-8 items-center justify-center border border-ink/20 text-lg text-ink-soft hover:bg-paper-dim hover:text-ink"
    >
      ×
    </button>
  );

  const searchInput = (
    <SearchInput
      ref={inputRef}
      value={query}
      onChange={handleQueryChange}
      labelledBy="global-search-title"
    />
  );

  const footer = (
    <>
      <span className="hidden md:inline">
        <KeyboardShortcuts />
      </span>
      {isSearching ? (
        <Link
          href={allResultsHref}
          onClick={onClose}
          className="text-xs font-medium text-blueprint underline-offset-4 hover:underline"
        >
          مشاهده همه نتایج
        </Link>
      ) : (
        <span className="text-[10px] text-ink-soft md:hidden">جستجوی سراسری</span>
      )}
    </>
  );

  /* Mobile: Ph4 bottom sheet. Desktop: original top-anchored palette (unchanged). */
  if (!isDesktop) {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        titleId="global-search-title"
        title={
          <>
            <span className="block font-mono text-[10px] font-normal tracking-widest text-line">
              {"// GLOBAL SEARCH"}
            </span>
            <span className="mt-1 block font-bold">جستجوی سراسری</span>
          </>
        }
        titleAction={closeButton}
        toolbar={searchInput}
        footer={footer}
        className="max-w-2xl"
        onKeyDown={handleKeyDown}
      >
        <div className="min-h-48">{resultsBody}</div>
      </Dialog>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-blueprint-deep/65 px-3 pt-[8vh] backdrop-blur-[1px] sm:pt-[12vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-search-title"
        onKeyDown={handleKeyDown}
        className="flex max-h-[78vh] w-full max-w-2xl flex-col border border-ink/35 bg-paper shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-ink/15 px-4 py-3">
          <div>
            <p className="font-mono text-[10px] tracking-widest text-line">
              {"// GLOBAL SEARCH"}
            </p>
            <h2 id="global-search-title" className="text-base font-bold text-ink">
              جستجوی سراسری
            </h2>
          </div>
          {closeButton}
        </div>

        <div className="border-b border-ink/15 p-3">{searchInput}</div>

        <div className="min-h-48 flex-1 overflow-y-auto">{resultsBody}</div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 px-3 py-2">
          <KeyboardShortcuts />
          {isSearching ? (
            <Link
              href={allResultsHref}
              onClick={onClose}
              className="text-xs font-medium text-blueprint underline-offset-4 hover:underline"
            >
              مشاهده همه نتایج
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
