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

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota / private mode
  }
}

export function listRecentlyViewed(): CxContentRef[] {
  return readJson<CxContentRef[]>(RECENT_KEY, []);
}

export function pushRecentlyViewed(item: CxContentRef) {
  const next = [
    { ...item, viewedAt: new Date().toISOString() },
    ...listRecentlyViewed().filter((row) => row.id !== item.id),
  ].slice(0, MAX_RECENT);
  writeJson(RECENT_KEY, next);
  return next;
}

export function listFavorites(): CxContentRef[] {
  return readJson<CxContentRef[]>(FAVORITES_KEY, []);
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
  writeJson(FAVORITES_KEY, next);
  return next;
}

export function listCompareServiceSlugs(): string[] {
  return readJson<string[]>(COMPARE_KEY, []);
}

export function toggleCompareService(slug: string): string[] {
  const current = listCompareServiceSlugs();
  const exists = current.includes(slug);
  let next: string[];
  if (exists) {
    next = current.filter((item) => item !== slug);
  } else {
    next = [...current, slug].slice(-MAX_COMPARE);
  }
  writeJson(COMPARE_KEY, next);
  return next;
}

export function clearCompareServices() {
  writeJson(COMPARE_KEY, []);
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
