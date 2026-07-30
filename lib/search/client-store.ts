import type { SearchEntityType, SearchHit } from "@/lib/services/search/dto";

export type StoredSearchHit = {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string | null;
  description: string | null;
  href: string;
  visitedAt: number;
};

const RECENT_KEY = "kadoos:search:recent";
const PINNED_KEY = "kadoos:search:pinned";

export const SEARCH_RECENT_MAX = 8;
export const SEARCH_PINNED_MAX = 12;

export function hitKey(hit: Pick<SearchHit, "type" | "id">) {
  return `${hit.type}:${hit.id}`;
}

function readStorage(key: string): StoredSearchHit[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredSearchHit);
  } catch {
    return [];
  }
}

function writeStorage(key: string, items: StoredSearchHit[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore quota / private mode failures.
  }
}

function isStoredSearchHit(value: unknown): value is StoredSearchHit {
  if (!value || typeof value !== "object") return false;
  const hit = value as Partial<StoredSearchHit>;
  return (
    typeof hit.id === "string" &&
    typeof hit.type === "string" &&
    typeof hit.title === "string" &&
    (hit.subtitle == null || typeof hit.subtitle === "string") &&
    (hit.description == null || typeof hit.description === "string") &&
    typeof hit.href === "string" &&
    typeof hit.visitedAt === "number"
  );
}

export function readRecentHits(): StoredSearchHit[] {
  return readStorage(RECENT_KEY);
}

export function readPinnedHits(): StoredSearchHit[] {
  return readStorage(PINNED_KEY);
}

export function toSearchHit(hit: StoredSearchHit): SearchHit {
  return {
    id: hit.id,
    type: hit.type,
    title: hit.title,
    subtitle: hit.subtitle,
    description: hit.description,
    href: hit.href,
    score: 0,
  };
}

export function recordRecentHit(hit: SearchHit): StoredSearchHit[] {
  const key = hitKey(hit);
  const without = readRecentHits().filter((item) => hitKey(item) !== key);
  const entry: StoredSearchHit = {
    id: hit.id,
    type: hit.type,
    title: hit.title,
    subtitle: hit.subtitle,
    description: hit.description,
    href: hit.href,
    visitedAt: Date.now(),
  };
  const next = [entry, ...without].slice(0, SEARCH_RECENT_MAX);
  writeStorage(RECENT_KEY, next);
  return next;
}

export function togglePinnedHit(hit: SearchHit): {
  pinned: StoredSearchHit[];
  recent: StoredSearchHit[];
} {
  const key = hitKey(hit);
  const pinned = readPinnedHits();
  const exists = pinned.some((item) => hitKey(item) === key);

  if (exists) {
    const nextPinned = pinned.filter((item) => hitKey(item) !== key);
    writeStorage(PINNED_KEY, nextPinned);
    return { pinned: nextPinned, recent: readRecentHits() };
  }

  const entry: StoredSearchHit = {
    id: hit.id,
    type: hit.type,
    title: hit.title,
    subtitle: hit.subtitle,
    description: hit.description,
    href: hit.href,
    visitedAt: Date.now(),
  };
  const nextPinned = [entry, ...pinned].slice(0, SEARCH_PINNED_MAX);
  writeStorage(PINNED_KEY, nextPinned);
  return { pinned: nextPinned, recent: readRecentHits() };
}

export function isPinnedHit(hit: Pick<SearchHit, "type" | "id">) {
  const key = hitKey(hit);
  return readPinnedHits().some((item) => hitKey(item) === key);
}
