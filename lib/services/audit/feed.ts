import { z } from "zod";

import type { Actor } from "@/lib/services/crm/visibility";
import { AUDIT_MODULES, type AuditFeedItem, type AuditModule } from "./dto";
import {
  assertAuditAdmin,
  AuditServiceError,
} from "./permissions";
import { queryAuditSources } from "./queries";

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

export type AuditFeed = {
  items: AuditFeedItem[];
  total: number;
  page: number;
  pageSize: number;
  filters: AuditFeedFilters;
  transitional: true;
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
  return b.entityType.localeCompare(a.entityType);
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
  const takePerSource = page * pageSize;
  const sourceResults = await queryAuditSources(
    {
      module,
      actorId,
      from: range.from,
      to: range.to,
    },
    takePerSource,
  );

  const total = sourceResults.reduce((sum, source) => sum + source.total, 0);
  const skip = (page - 1) * pageSize;
  const items = sourceResults
    .flatMap((source) => source.items)
    .sort(compareAuditItems)
    .slice(skip, skip + pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    filters: {
      module,
      actorId,
      from: formatDay(range.from),
      to: formatDay(range.to),
      page,
      pageSize,
    },
    transitional: true,
    completeHistory: false,
  };
}
