/**
 * First-party CX storage helpers (Sprint 15).
 * localStorage only — no consent cookies; anonymous marketing scoped.
 */

export type CxContentRef = {
  id: string;
  kind: "blog" | "news" | "service" | "project" | "page";
  title: string;
  href: string;
  viewedAt?: string;
};

const RECENT_KEY = "kadoos_cx_recent";
const FAVORITES_KEY = "kadoos_cx_favorites";
const COMPARE_KEY = "kadoos_cx_compare_services";
const BANNER_DISMISS_PREFIX = "kadoos_cx_banner_dismiss_";

const MAX_RECENT = 12;
const MAX_FAVORITES = 40;
const MAX_COMPARE = 3;

/** Stable empties for useSyncExternalStore getSnapshot / SSR. */
const EMPTY_RECENT: CxContentRef[] = [];
const EMPTY_FAVORITES: CxContentRef[] = [];
const EMPTY_COMPARE: string[] = [];

type SnapshotCache<T> = { raw: string | null; value: T };

const recentCache: SnapshotCache<CxContentRef[]> = {
  raw: null,
  value: EMPTY_RECENT,
};
const favoritesCache: SnapshotCache<CxContentRef[]> = {
  raw: null,
  value: EMPTY_FAVORITES,
};
const compareCache: SnapshotCache<string[]> = {
  raw: null,
  value: EMPTY_COMPARE,
};

function readCachedJson<T>(
  key: string,
  cache: SnapshotCache<T>,
  empty: T,
  parse: (raw: string) => T,
): T {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === cache.raw) return cache.value;
    if (!raw) {
      cache.raw = null;
      cache.value = empty;
      return empty;
    }
    const parsed = parse(raw);
    cache.raw = raw;
    cache.value = parsed;
    return parsed;
  } catch {
    cache.raw = null;
    cache.value = empty;
    return empty;
  }
}

function writeCachedJson<T>(
  key: string,
  value: T,
  cache: SnapshotCache<T>,
  empty: T,
) {
  if (typeof window === "undefined") return;
  const stable = Array.isArray(value) && value.length === 0 ? empty : value;
  try {
    const raw = JSON.stringify(stable);
    window.localStorage.setItem(key, raw);
    cache.raw = raw;
    cache.value = stable;
  } catch {
    // quota / private mode
  }
}

export function listRecentlyViewed(): CxContentRef[] {
  return readCachedJson(RECENT_KEY, recentCache, EMPTY_RECENT, (raw) => {
    const parsed = JSON.parse(raw) as CxContentRef[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : EMPTY_RECENT;
  });
}

export function pushRecentlyViewed(item: CxContentRef) {
  const next = [
    { ...item, viewedAt: new Date().toISOString() },
    ...listRecentlyViewed().filter((row) => row.id !== item.id),
  ].slice(0, MAX_RECENT);
  writeCachedJson(RECENT_KEY, next, recentCache, EMPTY_RECENT);
  return recentCache.value;
}

export function listFavorites(): CxContentRef[] {
  return readCachedJson(FAVORITES_KEY, favoritesCache, EMPTY_FAVORITES, (raw) => {
    const parsed = JSON.parse(raw) as CxContentRef[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : EMPTY_FAVORITES;
  });
}

export function isFavorite(id: string): boolean {
  return listFavorites().some((item) => item.id === id);
}

export function toggleFavorite(item: CxContentRef): CxContentRef[] {
  const current = listFavorites();
  const exists = current.some((row) => row.id === item.id);
  const next = exists
    ? current.filter((row) => row.id !== item.id)
    : [{ ...item }, ...current].slice(0, MAX_FAVORITES);
  writeCachedJson(FAVORITES_KEY, next, favoritesCache, EMPTY_FAVORITES);
  return favoritesCache.value;
}

export function listCompareServiceSlugs(): string[] {
  return readCachedJson(COMPARE_KEY, compareCache, EMPTY_COMPARE, (raw) => {
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : EMPTY_COMPARE;
  });
}

export function toggleCompareService(slug: string): string[] {
  const current = listCompareServiceSlugs();
  const exists = current.includes(slug);
  const next = exists
    ? current.filter((item) => item !== slug)
    : [...current, slug].slice(-MAX_COMPARE);
  writeCachedJson(COMPARE_KEY, next, compareCache, EMPTY_COMPARE);
  return compareCache.value;
}

export function clearCompareServices() {
  writeCachedJson(COMPARE_KEY, EMPTY_COMPARE, compareCache, EMPTY_COMPARE);
}

export function isBannerDismissed(id: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${BANNER_DISMISS_PREFIX}${id}`) === "1";
  } catch {
    return false;
  }
}

export function dismissBanner(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${BANNER_DISMISS_PREFIX}${id}`, "1");
  } catch {
    // ignore
  }
}
