/**
 * Advanced public search (Sprint 15) — autocomplete, fuzzy, trending, suggestions.
 * Marketing content only; never ERP federated search.
 */

import { prisma } from "@/lib/db/prisma";
import {
  getWebsiteSearchIndex,
  normalize,
  searchWebsiteContent,
  type WebsiteSearchDocument,
  type WebsiteSearchResult,
} from "@/lib/website/site-search";

export type AutocompleteItem = {
  id: string;
  title: string;
  href: string;
  typeLabel: string;
  type: WebsiteSearchDocument["type"];
};

export type SearchSuggestionBundle = {
  query: string;
  autocomplete: AutocompleteItem[];
  suggestions: string[];
  trending: { query: string; count: number }[];
};

/** Export normalize used by fuzzy helpers if not already exported — re-export path. */
function normalizeLocal(text: string): string {
  return normalize(text);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = i - 1;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cur = row[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + cost);
      prev = cur;
    }
  }
  return row[b.length]!;
}

function fuzzyScore(query: string, title: string, keywords: string): number {
  const q = normalizeLocal(query);
  const t = normalizeLocal(title);
  const hay = `${t} ${keywords}`;
  if (!q) return 0;

  let score = 0;
  const tokens = q.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (t.startsWith(token)) score += 8;
    else if (t.includes(token)) score += 5;
    else if (hay.includes(token)) score += 2;

    // Fuzzy: allow 1–2 edits for tokens length >= 3
    if (token.length >= 3) {
      const titleTokens = t.split(/\s+/).filter(Boolean);
      for (const word of titleTokens) {
        const dist = levenshtein(token, word.slice(0, token.length + 2));
        if (dist <= 1) score += 3;
        else if (dist <= 2 && token.length >= 5) score += 1;
      }
    }
  }
  return score;
}

/**
 * Ranked search with fuzzy matching layered on the existing index.
 */
export async function searchWebsiteContentAdvanced(
  rawQuery: string,
  limit = 40,
): Promise<WebsiteSearchResult & { mode: "exact" | "fuzzy" | "empty" }> {
  const exact = await searchWebsiteContent(rawQuery, limit);
  if (!rawQuery.trim()) {
    return { ...exact, mode: "empty" };
  }
  if (exact.items.length > 0) {
    return { ...exact, mode: "exact" };
  }

  const query = rawQuery.trim();
  const index = await getWebsiteSearchIndex();
  const items = index
    .map((doc) => ({
      doc,
      score: fuzzyScore(query, doc.title, doc.keywords),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.doc);

  return { query, total: items.length, items, mode: "fuzzy" };
}

export async function autocompleteWebsiteSearch(
  rawQuery: string,
  limit = 8,
): Promise<AutocompleteItem[]> {
  const query = rawQuery.trim();
  if (query.length < 1) return [];
  const index = await getWebsiteSearchIndex();
  return index
    .map((doc) => ({
      doc,
      score: fuzzyScore(query, doc.title, doc.keywords),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ doc }) => ({
      id: doc.id,
      title: doc.title,
      href: doc.href,
      typeLabel: doc.typeLabel,
      type: doc.type,
    }));
}

export async function getTrendingSearchQueries(
  days = 14,
  limit = 8,
): Promise<{ query: string; count: number }[]> {
  const since = new Date(Date.now() - Math.max(1, days) * 24 * 60 * 60 * 1000);
  const rows = await prisma.websiteAnalyticsEvent.groupBy({
    by: ["label"],
    where: {
      eventType: "search",
      occurredAt: { gte: since },
      label: { not: null },
    },
    _count: { _all: true },
    orderBy: { _count: { label: "desc" } },
    take: limit,
  });
  return rows
    .filter((row) => row.label)
    .map((row) => ({ query: row.label!, count: row._count._all }));
}

const STATIC_SUGGESTIONS = [
  "EPC",
  "نظارت",
  "استخدام",
  "گواهینامه",
  "مشاوره",
  "پروژه صنعتی",
];

export async function getSearchSuggestions(
  rawQuery: string,
): Promise<SearchSuggestionBundle> {
  const query = rawQuery.trim();
  const [autocomplete, trending] = await Promise.all([
    autocompleteWebsiteSearch(query, 8),
    getTrendingSearchQueries(14, 8),
  ]);

  const fromTitles = autocomplete.map((item) => item.title).slice(0, 4);
  const fromTrending = trending.map((t) => t.query).slice(0, 4);
  const suggestions = [
    ...new Set([...fromTitles, ...fromTrending, ...STATIC_SUGGESTIONS]),
  ].slice(0, 10);

  return { query, autocomplete, suggestions, trending };
}
