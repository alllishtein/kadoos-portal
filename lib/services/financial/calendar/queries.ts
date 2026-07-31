import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  getPersianDateParts,
  getPersianMonthBounds,
} from "@/lib/utils/persian-date";
import { FinancialServiceError } from "../errors";
import { assertFinanceAccess } from "../permissions";
import {
  checkToCalendarEvent,
  type CheckCalendarEvent,
} from "./events";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    schema.optional(),
  );

const calendarQuerySchema = z.object({
  from: optional(z.string()),
  to: optional(z.string()),
  year: optional(z.coerce.number().int().min(1300).max(1600)),
  month: optional(z.coerce.number().int().min(1).max(12)),
  type: optional(z.enum(["INCOME", "EXPENSE"])),
});

export type CheckCalendarFilters = z.infer<typeof calendarQuerySchema>;

const OVERDUE_PANEL_LIMIT = 100;

function parseDate(value: string, endOfDay: boolean): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new FinancialServiceError("Invalid calendar date", "VALIDATION");
  }
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}

function resolveRange(filters: CheckCalendarFilters) {
  if (filters.from || filters.to) {
    if (!filters.from || !filters.to) {
      throw new FinancialServiceError(
        "Both from and to are required",
        "VALIDATION",
      );
    }
    const from = parseDate(filters.from, false);
    const to = parseDate(filters.to, true);
    if (to < from || to.getTime() - from.getTime() > 62 * 86_400_000) {
      throw new FinancialServiceError("Invalid calendar range", "VALIDATION");
    }
    return { from, to };
  }

  const nowParts = getPersianDateParts(new Date());
  const year = filters.year ?? nowParts.year;
  const month = filters.month ?? nowParts.month;
  return getPersianMonthBounds(year, month);
}

function startOfLocalDay(d = new Date()): Date {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  return day;
}

export type CheckCalendarResult = {
  filters: CheckCalendarFilters;
  range: { from: Date; to: Date };
  events: CheckCalendarEvent[];
  /** Non-voided CHECK rows with checkDueDate < today (sar-resid gozashte). */
  overdue: CheckCalendarEvent[];
};

/**
 * Finance-owned check calendar feed (ADR-045 / ADR-023 pattern).
 * Does not import the Operations calendar module.
 */
export async function getCheckCalendar(
  actor: Actor,
  raw: unknown,
): Promise<CheckCalendarResult> {
  await assertFinanceAccess(actor);

  const parsed = calendarQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid calendar filters", "VALIDATION");
  }

  const filters = parsed.data;
  const range = resolveRange(filters);
  const today = startOfLocalDay();

  const typeFilter = filters.type ? { type: filters.type } : {};

  const [monthRows, overdueRows] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        voidedAt: null,
        paymentMethod: "CHECK",
        checkDueDate: { gte: range.from, lte: range.to },
        ...typeFilter,
      },
      select: {
        id: true,
        transactionNumber: true,
        type: true,
        amount: true,
        checkDueDate: true,
        companyLabel: true,
        company: { select: { name: true } },
      },
      orderBy: { checkDueDate: "asc" },
    }),
    prisma.transaction.findMany({
      where: {
        voidedAt: null,
        paymentMethod: "CHECK",
        checkDueDate: { lt: today },
        ...typeFilter,
      },
      select: {
        id: true,
        transactionNumber: true,
        type: true,
        amount: true,
        checkDueDate: true,
        companyLabel: true,
        company: { select: { name: true } },
      },
      orderBy: { checkDueDate: "asc" },
      take: OVERDUE_PANEL_LIMIT,
    }),
  ]);

  const events = monthRows
    .filter((row): row is typeof row & { checkDueDate: Date } =>
      Boolean(row.checkDueDate),
    )
    .map((row) => checkToCalendarEvent(row, today));

  const overdue = overdueRows
    .filter((row): row is typeof row & { checkDueDate: Date } =>
      Boolean(row.checkDueDate),
    )
    .map((row) => checkToCalendarEvent(row, today));

  return { filters, range, events, overdue };
}
