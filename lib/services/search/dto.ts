import { z } from "zod";

export const SEARCH_ENTITY_TYPES = [
  "USER",
  "COMPANY",
  "PROJECT",
  "TICKET",
  "RECRUITMENT",
  "MISSION",
  "SITE_VISIT",
  "EMPLOYEE",
  "PAYROLL_RUN",
  "TRANSACTION",
  "AUDIT_EVENT",
] as const;

export type SearchEntityType = (typeof SEARCH_ENTITY_TYPES)[number];

export type SearchHit = {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string | null;
  description: string | null;
  href: string;
  score: number;
};

export type SearchResponse = {
  query: string;
  total: number;
  results: SearchHit[];
};

/** Per-domain cap before merge (ADR-029). */
export const SEARCH_PER_DOMAIN_CAP = 5;
export const SEARCH_DEFAULT_LIMIT = 20;
export const SEARCH_MAX_LIMIT = 50;
export const SEARCH_MAX_OFFSET = 500;
export const SEARCH_Q_MIN = 2;
export const SEARCH_Q_MAX = 100;

export const DOMAIN_WEIGHTS: Record<SearchEntityType, number> = {
  TICKET: 100,
  PROJECT: 90,
  COMPANY: 80,
  USER: 70,
  RECRUITMENT: 70,
  TRANSACTION: 60,
  EMPLOYEE: 55,
  PAYROLL_RUN: 55,
  MISSION: 50,
  SITE_VISIT: 50,
  AUDIT_EVENT: 40,
};

const TYPE_ALIASES: Record<string, SearchEntityType> = {
  USER: "USER",
  USERS: "USER",
  COMPANY: "COMPANY",
  COMPANIES: "COMPANY",
  PROJECT: "PROJECT",
  PROJECTS: "PROJECT",
  TICKET: "TICKET",
  TICKETS: "TICKET",
  RECRUITMENT: "RECRUITMENT",
  MISSION: "MISSION",
  MISSIONS: "MISSION",
  SITE_VISIT: "SITE_VISIT",
  SITEVISIT: "SITE_VISIT",
  "SITE-VISIT": "SITE_VISIT",
  SITE_VISITS: "SITE_VISIT",
  EMPLOYEE: "EMPLOYEE",
  EMPLOYEES: "EMPLOYEE",
  PAYROLL_RUN: "PAYROLL_RUN",
  PAYROLL_RUNS: "PAYROLL_RUN",
  TRANSACTION: "TRANSACTION",
  TRANSACTIONS: "TRANSACTION",
  FINANCE: "TRANSACTION",
  AUDIT: "AUDIT_EVENT",
  AUDIT_EVENT: "AUDIT_EVENT",
  AUDIT_EVENTS: "AUDIT_EVENT",
};

export type SearchServiceErrorCode =
  | "FORBIDDEN"
  | "UNAUTHORIZED"
  | "VALIDATION";

export class SearchServiceError extends Error {
  constructor(
    message: string,
    public readonly code: SearchServiceErrorCode,
  ) {
    super(message);
    this.name = "SearchServiceError";
  }
}

export function parseSearchTypes(raw: unknown): SearchEntityType[] | undefined {
  if (raw == null || raw === "") return undefined;
  const parts = String(raw)
    .split(",")
    .map((part) => part.trim().toUpperCase().replace(/[\s-]+/g, "_"))
    .filter(Boolean);
  if (parts.length === 0) return undefined;

  const out: SearchEntityType[] = [];
  const push = (type: SearchEntityType) => {
    if (!out.includes(type)) out.push(type);
  };

  for (const part of parts) {
    if (part === "PAYROLL") {
      push("EMPLOYEE");
      push("PAYROLL_RUN");
      continue;
    }
    const mapped = TYPE_ALIASES[part];
    if (!mapped) {
      throw new SearchServiceError(`Unknown type: ${part}`, "VALIDATION");
    }
    push(mapped);
  }
  return out;
}

export const searchQuerySchema = z.object({
  q: z.string().trim().min(SEARCH_Q_MIN).max(SEARCH_Q_MAX),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(SEARCH_MAX_LIMIT)
    .default(SEARCH_DEFAULT_LIMIT),
  offset: z.coerce.number().int().min(0).max(SEARCH_MAX_OFFSET).default(0),
  types: z.string().optional(),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;

export type SearchQuery = {
  q: string;
  limit: number;
  offset: number;
  types?: SearchEntityType[];
};

/**
 * Lexical strength 0–100 combined with domain weight.
 * Exact / prefix / contains on primary, then secondary fields.
 */
export function scoreHit(
  type: SearchEntityType,
  q: string,
  primary: string,
  secondary: Array<string | null | undefined> = [],
): number {
  const needle = q.trim().toLowerCase();
  const primaryNorm = primary.trim().toLowerCase();
  let lexical = 10;

  if (primaryNorm === needle) lexical = 100;
  else if (primaryNorm.startsWith(needle)) lexical = 80;
  else if (primaryNorm.includes(needle)) lexical = 50;
  else {
    for (const field of secondary) {
      if (!field) continue;
      const value = field.trim().toLowerCase();
      if (value === needle) {
        lexical = 70;
        break;
      }
      if (value.startsWith(needle)) {
        lexical = Math.max(lexical, 40);
      } else if (value.includes(needle)) {
        lexical = Math.max(lexical, 20);
      }
    }
  }

  return DOMAIN_WEIGHTS[type] + lexical;
}

export function snippet(
  value: string | null | undefined,
  max = 120,
): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

export function normalizeScores(hits: SearchHit[]): SearchHit[] {
  if (hits.length === 0) return hits;
  const max = Math.max(...hits.map((hit) => hit.score));
  if (max <= 0) return hits.map((hit) => ({ ...hit, score: 0 }));
  return hits.map((hit) => ({
    ...hit,
    score: Math.round((hit.score / max) * 1000) / 1000,
  }));
}
