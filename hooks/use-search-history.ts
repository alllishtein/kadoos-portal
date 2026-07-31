"use client";

import { useCallback, useEffect, useState } from "react";

import {
  readPinnedHits,
  readRecentHits,
  recordRecentHit,
  togglePinnedHit,
  toSearchHit,
  type StoredSearchHit,
} from "@/lib/search/client-store";
import type { SearchHit } from "@/lib/services/search/dto";

type SearchHistoryState = {
  pinned: SearchHit[];
  recent: SearchHit[];
};

function toHits(items: StoredSearchHit[]): SearchHit[] {
  return items.map(toSearchHit);
}

function readState(): SearchHistoryState {
  return {
    pinned: toHits(readPinnedHits()),
    recent: toHits(readRecentHits()),
  };
}

/**
 * Search history is only consumed by SearchDialog, which is loaded via
 * `next/dynamic(..., { ssr: false })`. The lazy useState initializer therefore
 * always runs on the client with `window` available — no SSR empty shell and
 * no hydration mismatch. Cross-tab updates still arrive via `storage` events.
 */
export function useSearchHistory() {
  const [state, setState] = useState<SearchHistoryState>(readState);

  const refresh = useCallback(() => {
    setState(readState());
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === "kadoos:search:recent" ||
        event.key === "kadoos:search:pinned"
      ) {
        refresh();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const rememberHit = useCallback(
    (hit: SearchHit) => {
      recordRecentHit(hit);
      refresh();
    },
    [refresh],
  );

  const togglePin = useCallback(
    (hit: SearchHit) => {
      togglePinnedHit(hit);
      refresh();
    },
    [refresh],
  );

  return {
    pinned: state.pinned,
    recent: state.recent,
    rememberHit,
    togglePin,
    refresh,
  };
}
