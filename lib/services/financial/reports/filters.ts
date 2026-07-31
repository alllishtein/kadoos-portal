import type { Prisma } from "@prisma/client";

import {
  financeReportFilterSchema,
  type FinanceReportFilters,
} from "@/lib/validations/finance";
import { FinancialServiceError } from "../errors";
import { buildTransactionWhere, parseDayBound } from "../queries";

/** Default HTML/CSV window when neither `from` nor `to` is provided. */
export const FINANCE_REPORT_DEFAULT_MONTHS = 12;

/** Inclusive calendar-month span cap (protects large unscoped queries). */
export const FINANCE_REPORT_MAX_MONTHS = 36;

export type FinanceReportRange = {
  from: Date;
  to: Date;
  /** True when the window was filled because the caller omitted dates. */
  isDefault: boolean;
};

export type ParsedFinanceReportQuery = {
  filters: FinanceReportFilters;
  range: FinanceReportRange;
  where: Prisma.TransactionWhereInput;
  /** Due-date-scoped pending checks (independent of report createdAt window). */
  pendingWhere: Prisma.TransactionWhereInput;
};

function defaultReportRange(now = new Date()): FinanceReportRange {
  const to = new Date(now);
  to.setHours(23, 59, 59, 999);

  const from = new Date(now);
  from.setMonth(from.getMonth() - (FINANCE_REPORT_DEFAULT_MONTHS - 1));
  from.setDate(1);
  from.setHours(0, 0, 0, 0);

  return { from, to, isDefault: true };
}

function monthSpan(from: Date, to: Date): number {
  return (
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth()) +
    1
  );
}

/**
 * Resolve createdAt bounds: explicit `from`/`to` (or createdFrom/createdTo),
 * otherwise the rolling default window used by HTML reports historically.
 */
export function resolveFinanceReportRange(
  filters: FinanceReportFilters,
): FinanceReportRange {
  const hasFrom = Boolean(filters.createdFrom);
  const hasTo = Boolean(filters.createdTo);

  if (!hasFrom && !hasTo) {
    return defaultReportRange();
  }

  if (hasFrom) {
    const from = parseDayBound(filters.createdFrom, false);
    if (!from) {
      throw new FinancialServiceError("Invalid from date", "VALIDATION");
    }
    const to = hasTo
      ? parseDayBound(filters.createdTo, true)
      : (() => {
          const end = new Date();
          end.setHours(23, 59, 59, 999);
          return end;
        })();
    if (!to) {
      throw new FinancialServiceError("Invalid to date", "VALIDATION");
    }
    if (from.getTime() > to.getTime()) {
      throw new FinancialServiceError("Invalid date range", "VALIDATION");
    }
    if (monthSpan(from, to) > FINANCE_REPORT_MAX_MONTHS) {
      throw new FinancialServiceError("Date range too large", "VALIDATION");
    }
    return { from, to, isDefault: false };
  }

  // to only
  const to = parseDayBound(filters.createdTo, true);
  if (!to) {
    throw new FinancialServiceError("Invalid to date", "VALIDATION");
  }
  const from = new Date(to);
  from.setMonth(from.getMonth() - (FINANCE_REPORT_DEFAULT_MONTHS - 1));
  from.setDate(1);
  from.setHours(0, 0, 0, 0);
  if (from.getTime() > to.getTime()) {
    throw new FinancialServiceError("Invalid date range", "VALIDATION");
  }
  return { from, to, isDefault: false };
}

export function buildFinanceReportWhere(
  filters: FinanceReportFilters,
  range: FinanceReportRange,
): Prisma.TransactionWhereInput {
  const where = buildTransactionWhere({
    ...filters,
    createdFrom: undefined,
    createdTo: undefined,
  });

  where.createdAt = {
    gte: range.from,
    lte: range.to,
  };

  if (filters.source) {
    where.source = filters.source;
  }

  if (filters.status === "VOIDED") {
    where.voidedAt = { not: null };
  }

  return where;
}

/**
 * Pending checks for HTML reports — keyed by `checkDueDate`, not the report
 * `createdAt` window (ADR-027 debt / ADR-045). Other report filters still apply.
 */
export function buildPendingChecksWhere(
  filters: FinanceReportFilters,
): Prisma.TransactionWhereInput {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // CASH-only filter ⇒ no pending checks.
  if (filters.paymentMethod === "CASH") {
    return { id: { in: [] } };
  }

  const where = buildTransactionWhere({
    ...filters,
    createdFrom: undefined,
    createdTo: undefined,
    checkDueFrom: undefined,
    checkDueTo: undefined,
    paymentMethod: undefined,
  });

  where.paymentMethod = "CHECK";
  where.checkDueDate = { gte: today };

  if (filters.source) {
    where.source = filters.source;
  }

  if (filters.status === "VOIDED") {
    where.voidedAt = { not: null };
  }

  return where;
}

/**
 * Single entry point for HTML reports and CSV exports — identical filter semantics.
 */
export function parseFinanceReportQuery(raw: unknown): ParsedFinanceReportQuery {
  const parsed = financeReportFilterSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid report filters", "VALIDATION");
  }

  const filters = parsed.data;
  const range = resolveFinanceReportRange(filters);
  const where = buildFinanceReportWhere(filters, range);
  const pendingWhere = buildPendingChecksWhere(filters);

  return { filters, range, where, pendingWhere };
}
