import type { PayrollRunStatus, TransactionType } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { hasPayrollAdminAccess } from "@/lib/services/payroll/permissions";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";
import { assertFinanceAccess } from "../permissions";
import {
  addToBucket,
  bucketsToList,
  bucketForDate,
  emptyBuckets,
  startOfLocalDay,
  type ForecastBucketId,
  type ForecastBucketTotals,
} from "./buckets";

/** Unpaid GENERATED+ runs — real netTotal, not yet settled in the ledger bridge. */
const FORECAST_PAYROLL_STATUSES: ReadonlySet<PayrollRunStatus> = new Set([
  "GENERATED",
  "IN_REVIEW",
  "APPROVED",
  "LOCKED",
]);

const PAYROLL_RUN_PAGE_SIZE = 50;
const PAYROLL_RUN_MAX_PAGES = 5;

export type ForecastCheckLine = {
  kind: "CHECK";
  id: string;
  transactionNumber: string;
  type: TransactionType;
  amount: number;
  checkDueDate: Date;
  companyLabel: string | null;
  href: string;
  bucket: ForecastBucketId;
};

export type ForecastPayrollLine = {
  kind: "PAYROLL";
  id: string;
  runNumber: string;
  periodId: string;
  periodLabel: string;
  status: PayrollRunStatus;
  netTotal: number;
  endDate: Date;
  href: string;
  bucket: ForecastBucketId;
};

export type CashflowForecast = {
  asOf: string;
  buckets: ForecastBucketTotals[];
  checks: ForecastCheckLine[];
  /**
   * Null when the actor lacks payroll.admin (null-gate — never zero-fill).
   * Empty array when payroll is readable but nothing qualifies.
   */
  payroll: ForecastPayrollLine[] | null;
};

function companyLabelOf(row: {
  companyLabel: string | null;
  company: { name: string } | null;
}): string | null {
  return row.company?.name ?? row.companyLabel;
}

async function loadForecastChecks(
  today: Date,
): Promise<ForecastCheckLine[]> {
  const horizonEnd = new Date(today);
  horizonEnd.setDate(horizonEnd.getDate() + 90);
  horizonEnd.setHours(23, 59, 59, 999);

  // Overdue: any past due. Forward: through +90 days.
  const rows = await prisma.transaction.findMany({
    where: {
      voidedAt: null,
      paymentMethod: "CHECK",
      checkDueDate: { not: null, lte: horizonEnd },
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
  });

  const lines: ForecastCheckLine[] = [];
  for (const row of rows) {
    if (!row.checkDueDate) continue;
    const bucket = bucketForDate(row.checkDueDate, today);
    if (!bucket) continue;
    lines.push({
      kind: "CHECK",
      id: row.id,
      transactionNumber: row.transactionNumber,
      type: row.type,
      amount: Number(row.amount),
      checkDueDate: row.checkDueDate,
      companyLabel: companyLabelOf(row),
      href: `/admin/financial/${row.id}`,
      bucket,
    });
  }
  return lines;
}

async function loadForecastPayroll(
  actor: Actor,
  today: Date,
): Promise<ForecastPayrollLine[] | null> {
  if (!(await hasPayrollAdminAccess(actor))) {
    return null;
  }

  const lines: ForecastPayrollLine[] = [];
  let page = 1;
  let total = Infinity;

  while (
    page <= PAYROLL_RUN_MAX_PAGES &&
    (page - 1) * PAYROLL_RUN_PAGE_SIZE < total
  ) {
    const result = await listPayrollRuns(actor, {
      page,
      pageSize: PAYROLL_RUN_PAGE_SIZE,
    });
    total = result.total;

    for (const run of result.items) {
      if (!FORECAST_PAYROLL_STATUSES.has(run.status)) continue;
      const endDate = run.period.endDate;
      const bucket = bucketForDate(endDate, today);
      if (!bucket) continue;

      lines.push({
        kind: "PAYROLL",
        id: run.id,
        runNumber: run.runNumber,
        periodId: run.period.id,
        periodLabel: run.period.label,
        status: run.status,
        netTotal: Number(run.netTotal),
        endDate,
        href: `/admin/payroll/runs/${run.id}`,
        bucket,
      });
    }

    if (result.items.length < PAYROLL_RUN_PAGE_SIZE) break;
    page += 1;
  }

  lines.sort((a, b) => a.endDate.getTime() - b.endDate.getTime());
  return lines;
}

/**
 * Deterministic 30/60/90 (+ overdue) cashflow projection over known CHECK dues
 * and unpaid GENERATED+ payroll runs (ADR-045).
 */
export async function getCashflowForecast(
  actor: Actor,
): Promise<CashflowForecast> {
  await assertFinanceAccess(actor);

  const today = startOfLocalDay();
  const [checks, payroll] = await Promise.all([
    loadForecastChecks(today),
    loadForecastPayroll(actor, today),
  ]);

  const buckets = emptyBuckets();

  for (const line of checks) {
    const direction = line.type === "INCOME" ? "inflow" : "outflow";
    addToBucket(buckets, line.bucket, direction, line.amount);
  }

  if (payroll) {
    for (const line of payroll) {
      addToBucket(buckets, line.bucket, "outflow", line.netTotal);
    }
  }

  return {
    asOf: today.toISOString(),
    buckets: bucketsToList(buckets),
    checks,
    payroll,
  };
}

/** Lightweight dashboard teaser — same ACL + null-gate as full forecast. */
export type CashflowForecastTeaser = {
  asOf: string;
  href: string;
  /** Next 0–30 day net (checks + payroll when allowed). */
  next30Net: number;
  overdueNet: number;
  pendingChecksCount: number;
  overdueChecksCount: number;
  /**
   * Null when actor lacks payroll.admin.
   * Otherwise count of unpaid GENERATED+ runs in overdue ∪ 0–90.
   */
  upcomingPayrollCount: number | null;
};

export async function getCashflowForecastTeaser(
  actor: Actor,
): Promise<CashflowForecastTeaser> {
  const forecast = await getCashflowForecast(actor);
  const byId = Object.fromEntries(
    forecast.buckets.map((b) => [b.id, b]),
  ) as Record<ForecastBucketId, ForecastBucketTotals>;

  return {
    asOf: forecast.asOf,
    href: "/admin/financial/forecast",
    next30Net: byId.d0_30.net,
    overdueNet: byId.overdue.net,
    pendingChecksCount: forecast.checks.filter((c) => c.bucket !== "overdue")
      .length,
    overdueChecksCount: forecast.checks.filter((c) => c.bucket === "overdue")
      .length,
    upcomingPayrollCount:
      forecast.payroll === null ? null : forecast.payroll.length,
  };
}
