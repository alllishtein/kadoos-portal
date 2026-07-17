import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  AUDIT_MODULES,
  auditActorName,
  buildAuditHref,
  type AuditFeedItem,
  type AuditModule,
} from "./dto";
import {
  assertAuditAdmin,
  AuditServiceError,
} from "./permissions";
import { queryAuditSources } from "./queries";

/**
 * Feed source strategy (Search M2):
 * 1. Prefer `AuditEvent` ledger when it has any rows.
 * 2. Fall back to the M1 federated seven-table merge when the ledger is empty
 *    (fresh migration, no dual-writes yet) OR when
 *    `AUDIT_FEED_FEDERATED=1` forces the transitional adapter.
 *
 * After the first dual-write, SUPER_ADMIN reads the ledger only. Pre-M2
 * history is not backfilled here (labelled incomplete). Remove the flag once
 * operators no longer need the federated emergency path.
 */
const FORCE_FEDERATED = process.env.AUDIT_FEED_FEDERATED === "1";

const optionalString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().optional(),
);

const auditFeedQuerySchema = z.object({
  module: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.enum(AUDIT_MODULES).optional(),
  ),
  actorId: optionalString,
  from: optionalString,
  to: optionalString,
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(25),
});

export type AuditFeedFilters = {
  module?: AuditModule;
  actorId?: string;
  from: string;
  to: string;
  page: number;
  pageSize: number;
};

export type AuditFeedSource = "ledger" | "federated";

export type AuditFeed = {
  items: AuditFeedItem[];
  total: number;
  page: number;
  pageSize: number;
  filters: AuditFeedFilters;
  source: AuditFeedSource;
  /** True while reading the M1 federated adapter. */
  transitional: boolean;
  /** Always false until an explicit backfill ships (M3+). */
  completeHistory: false;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_INTERACTIVE_DAYS = 366;

function parseDay(value: string, endOfDay: boolean): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const suffix = endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z";
  const date = new Date(`${value}${suffix}`);
  if (Number.isNaN(date.getTime()) || formatDay(date) !== value) return null;
  return date;
}

function formatDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function resolveRange(fromValue?: string, toValue?: string) {
  const now = new Date();
  const defaultTo = new Date(now);
  defaultTo.setUTCHours(23, 59, 59, 999);

  const defaultFrom = new Date(defaultTo);
  defaultFrom.setUTCDate(defaultFrom.getUTCDate() - 29);
  defaultFrom.setUTCHours(0, 0, 0, 0);

  const to = toValue ? parseDay(toValue, true) : defaultTo;
  if (!to) {
    throw new AuditServiceError("Invalid to date", "VALIDATION");
  }

  const from = fromValue
    ? parseDay(fromValue, false)
    : toValue
      ? (() => {
          const value = new Date(to);
          value.setUTCDate(value.getUTCDate() - 29);
          value.setUTCHours(0, 0, 0, 0);
          return value;
        })()
      : defaultFrom;

  if (!from) {
    throw new AuditServiceError("Invalid from date", "VALIDATION");
  }
  if (from.getTime() > to.getTime()) {
    throw new AuditServiceError("Invalid date range", "VALIDATION");
  }
  if (to.getTime() - from.getTime() >= MAX_INTERACTIVE_DAYS * DAY_MS) {
    throw new AuditServiceError("Date range too large", "VALIDATION");
  }

  return { from, to };
}

function compareAuditItems(a: AuditFeedItem, b: AuditFeedItem): number {
  const byTime = b.occurredAt.getTime() - a.occurredAt.getTime();
  if (byTime !== 0) return byTime;
  const byId = b.id.localeCompare(a.id);
  if (byId !== 0) return byId;
  const byModule = b.module.localeCompare(a.module);
  if (byModule !== 0) return byModule;
  return String(b.entityType).localeCompare(String(a.entityType));
}

async function ledgerHasRows(): Promise<boolean> {
  const row = await prisma.auditEvent.findFirst({ select: { id: true } });
  return Boolean(row);
}

async function getFederatedAuditFeed(
  range: { from: Date; to: Date },
  filters: {
    module?: AuditModule;
    actorId?: string;
    page: number;
    pageSize: number;
  },
): Promise<Omit<AuditFeed, "filters"> & { filtersBase: typeof filters }> {
  const takePerSource = filters.page * filters.pageSize;
  const sourceResults = await queryAuditSources(
    {
      module: filters.module,
      actorId: filters.actorId,
      from: range.from,
      to: range.to,
    },
    takePerSource,
  );

  const total = sourceResults.reduce((sum, source) => sum + source.total, 0);
  const skip = (filters.page - 1) * filters.pageSize;
  const items = sourceResults
    .flatMap((source) => source.items)
    .sort(compareAuditItems)
    .slice(skip, skip + filters.pageSize);

  return {
    items,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    filtersBase: filters,
    source: "federated",
    transitional: true,
    completeHistory: false,
  };
}

async function getLedgerAuditFeed(
  range: { from: Date; to: Date },
  filters: {
    module?: AuditModule;
    actorId?: string;
    page: number;
    pageSize: number;
  },
): Promise<Omit<AuditFeed, "filters"> & { filtersBase: typeof filters }> {
  const where: Prisma.AuditEventWhereInput = {
    occurredAt: { gte: range.from, lte: range.to },
    ...(filters.module ? { module: filters.module } : {}),
    ...(filters.actorId ? { actorId: filters.actorId } : {}),
  };

  const skip = (filters.page - 1) * filters.pageSize;
  const [rows, total] = await Promise.all([
    prisma.auditEvent.findMany({
      where,
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      skip,
      take: filters.pageSize,
      select: {
        id: true,
        module: true,
        eventType: true,
        entityType: true,
        entityId: true,
        actorId: true,
        actorName: true,
        occurredAt: true,
        summary: true,
        metadata: true,
      },
    }),
    prisma.auditEvent.count({ where }),
  ]);

  const items: AuditFeedItem[] = rows.map((row) => ({
    id: row.id,
    module: row.module,
    eventType: row.eventType,
    entityType: row.entityType,
    entityId: row.entityId,
    actorId: row.actorId,
    actorName: row.actorName?.trim()
      ? row.actorName
      : auditActorName(row.actorId, null),
    occurredAt: row.occurredAt,
    summary: row.summary,
    href: buildAuditHref(row.entityType, row.entityId, row.metadata),
  }));

  return {
    items,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    filtersBase: filters,
    source: "ledger",
    transitional: false,
    completeHistory: false,
  };
}

export async function getAuditFeed(
  actor: Actor,
  raw: unknown,
): Promise<AuditFeed> {
  assertAuditAdmin(actor);

  const parsed = auditFeedQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new AuditServiceError("Invalid audit filters", "VALIDATION");
  }

  const { module, actorId, page, pageSize } = parsed.data;
  const range = resolveRange(parsed.data.from, parsed.data.to);
  const filterBase = { module, actorId, page, pageSize };

  const useFederated = FORCE_FEDERATED || !(await ledgerHasRows());
  const result = useFederated
    ? await getFederatedAuditFeed(range, filterBase)
    : await getLedgerAuditFeed(range, filterBase);

  return {
    items: result.items,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    source: result.source,
    transitional: result.transitional,
    completeHistory: false,
    filters: {
      module,
      actorId,
      from: formatDay(range.from),
      to: formatDay(range.to),
      page,
      pageSize,
    },
  };
}
