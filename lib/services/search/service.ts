import type { Actor } from "@/lib/services/crm/visibility";
import { LicensedModule } from "@prisma/client";
import {
  assertModuleLicensed,
  getLicenseSnapshot,
} from "@/lib/services/licensing";
import {
  normalizeScores,
  parseSearchTypes,
  searchQuerySchema,
  SearchServiceError,
  type SearchHit,
  type SearchQuery,
  type SearchResponse,
} from "./dto";
import { dedupeAgainstExact, resolveExactHits } from "./exact-resolvers";
import { adaptersForRequest } from "./registry";

function parseSearchQuery(raw: unknown): SearchQuery {
  const parsed = searchQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new SearchServiceError("Invalid search query", "VALIDATION");
  }
  return {
    q: parsed.data.q,
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    types: parseSearchTypes(parsed.data.types),
  };
}

function compareHits(a: SearchHit, b: SearchHit): number {
  const byScore = b.score - a.score;
  if (byScore !== 0) return byScore;
  return a.id.localeCompare(b.id);
}

/**
 * Federated global search (ADR-029).
 * Exact identifier resolution runs before federated ranking.
 * Failed adapters/resolvers degrade to empty (logged).
 */
export async function globalSearch(
  actor: Actor,
  raw: unknown,
): Promise<SearchResponse> {
  await assertModuleLicensed(LicensedModule.SEARCH);
  const query = parseSearchQuery(raw);
  const snapshot = await getLicenseSnapshot();
  const adapters = adaptersForRequest(actor, query.types, snapshot);

  const [exact, batches] = await Promise.all([
    resolveExactHits(actor, query.q, query.types, snapshot).catch((error) => {
      console.error("[search.exact]", error);
      return [] as SearchHit[];
    }),
    Promise.all(
      adapters.map(async (adapter) => {
        try {
          const hits = await adapter.search(actor, query.q, query.types);
          if (!query.types || query.types.length === 0) return hits;
          return hits.filter((hit) => query.types!.includes(hit.type));
        } catch (error) {
          console.error(`[search.adapter.${adapter.id}]`, error);
          return [] as SearchHit[];
        }
      }),
    ),
  ]);

  const federated = normalizeScores(
    dedupeAgainstExact(batches.flat(), exact).sort(compareHits),
  ).map((hit) => ({ ...hit, score: Math.min(hit.score, 0.999) }));

  const merged = [...exact.sort(compareHits), ...federated];
  const results = merged.slice(query.offset, query.offset + query.limit);

  return {
    query: query.q,
    total: merged.length,
    results,
  };
}
