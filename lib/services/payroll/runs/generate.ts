import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { buildAdvanceRecoveryItems } from "../calc/advances";
import { applyExtensionHooks } from "../calc/extensions";
import {
  buildCompensationItems,
  pickCompensationProfile,
} from "../calc/snapshot";
import { computeLineTotals, computeRunTotals } from "../calc/totals";
import type { SkippedEmployee, SnapshotItem } from "../calc/types";
import { PayrollServiceError } from "../errors";
import { notifyPayrollGenerated } from "../notify";
import { assertGeneratePayroll } from "../permissions";
import {
  payrollRunDetailInclude,
  toDecimal,
} from "./repository";
import { assertCanGenerate } from "./status";
import { appendPayrollRunEvent } from "./events";

async function loadEligibleEmployees(
  db: DbClient,
  periodStart: Date,
  periodEnd: Date,
) {
  return db.employeeProfile.findMany({
    where: {
      isPayrollActive: true,
      AND: [
        { OR: [{ hireDate: null }, { hireDate: { lte: periodEnd } }] },
        {
          OR: [
            { terminationDate: null },
            { terminationDate: { gte: periodStart } },
          ],
        },
      ],
    },
    include: {
      user: { select: { id: true, name: true } },
      compensationProfiles: {
        include: { components: { orderBy: { sortOrder: "asc" } } },
        orderBy: { effectiveFrom: "desc" },
      },
      advances: {
        where: { status: "DISBURSED", balance: { gt: 0 } },
      },
    },
    orderBy: { employeeNumber: "asc" },
  });
}

type BuiltLine = {
  employeeId: string;
  employeeNumber: string;
  employeeName: string | null;
  departmentId: string | null;
  compensationProfileId: string;
  currency: string;
  baseSalary: number;
  items: SnapshotItem[];
  totals: ReturnType<typeof computeLineTotals>;
};

function buildEmployeeLine(
  employee: Awaited<ReturnType<typeof loadEligibleEmployees>>[number],
  periodStart: Date,
  periodEnd: Date,
): { line: BuiltLine } | { skip: SkippedEmployee } {
  const profile = pickCompensationProfile(
    employee.compensationProfiles,
    periodStart,
    periodEnd,
  );
  if (!profile) {
    return {
      skip: {
        employeeId: employee.id,
        employeeNumber: employee.employeeNumber,
        reason: "NO_COMPENSATION_OVERLAP",
      },
    };
  }

  const { baseSalary, items: compensationItems } =
    buildCompensationItems(profile);

  const advanceItems = buildAdvanceRecoveryItems(
    employee.advances,
    compensationItems.length,
  );

  const extensionItems = applyExtensionHooks({
    employeeId: employee.id,
    periodStart,
    periodEnd,
    compensationProfileId: profile.id,
    itemsSoFar: [...compensationItems, ...advanceItems],
  }).map((item, i) => ({
    ...item,
    sortOrder: compensationItems.length + advanceItems.length + i,
  }));

  const items = [...compensationItems, ...advanceItems, ...extensionItems];
  const totals = computeLineTotals(items);

  if (totals.netAmount < 0) {
    return {
      skip: {
        employeeId: employee.id,
        employeeNumber: employee.employeeNumber,
        reason: "NEGATIVE_NET",
      },
    };
  }

  return {
    line: {
      employeeId: employee.id,
      employeeNumber: employee.employeeNumber,
      employeeName: employee.user.name ?? null,
      departmentId: employee.departmentId,
      compensationProfileId: profile.id,
      currency: profile.currency,
      baseSalary,
      items,
      totals,
    },
  };
}

/**
 * Core generate path — must be called inside a transaction with a DRAFT run lock.
 * Rejects the whole run if any included line would have negative net (after skip path
 * for NO_COMPENSATION; NEGATIVE_NET fails the generate).
 */
export async function generatePayrollRunInTransaction(
  tx: DbClient,
  runId: string,
  actorId: string,
): Promise<{ skipped: SkippedEmployee[] }> {
  const locked = await tx.payrollRun.updateMany({
    where: { id: runId, status: "DRAFT" },
    data: { updatedAt: new Date() },
  });
  if (locked.count !== 1) {
    throw new PayrollServiceError(
      "Run is not DRAFT or concurrent generate in progress",
      "CONFLICT",
    );
  }

  const run = await tx.payrollRun.findUnique({
    where: { id: runId },
    include: {
      period: {
        select: {
          id: true,
          status: true,
          startDate: true,
          endDate: true,
          label: true,
        },
      },
    },
  });
  if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");
  assertCanGenerate(run.status);
  if (run.period.status !== "OPEN") {
    throw new PayrollServiceError("Period is not OPEN", "CONFLICT");
  }

  await tx.payrollLine.deleteMany({ where: { runId } });

  const employees = await loadEligibleEmployees(
    tx,
    run.period.startDate,
    run.period.endDate,
  );

  const skipped: SkippedEmployee[] = [];
  const builtLines: BuiltLine[] = [];
  let runCurrency = run.currency || "IRR";
  let currencyLocked = false;

  for (const employee of employees) {
    const result = buildEmployeeLine(
      employee,
      run.period.startDate,
      run.period.endDate,
    );
    if ("skip" in result) {
      if (result.skip.reason === "NEGATIVE_NET") {
        throw new PayrollServiceError(
          `Negative net for employee ${result.skip.employeeNumber}`,
          "VALIDATION",
        );
      }
      skipped.push(result.skip);
      continue;
    }

    if (!currencyLocked) {
      runCurrency = result.line.currency || "IRR";
      currencyLocked = true;
    } else if ((result.line.currency || "IRR") !== runCurrency) {
      throw new PayrollServiceError(
        "Mixed currencies across employees are not supported",
        "VALIDATION",
      );
    }

    builtLines.push(result.line);
  }

  for (const line of builtLines) {
    await tx.payrollLine.create({
      data: {
        runId,
        employeeId: line.employeeId,
        employeeNumber: line.employeeNumber,
        employeeName: line.employeeName,
        departmentId: line.departmentId,
        compensationProfileId: line.compensationProfileId,
        currency: line.currency,
        baseSalary: toDecimal(line.baseSalary),
        earningsTotal: toDecimal(line.totals.earningsTotal),
        deductionsTotal: toDecimal(line.totals.deductionsTotal),
        advanceRecoveryTotal: toDecimal(line.totals.advanceRecoveryTotal),
        grossAmount: toDecimal(line.totals.grossAmount),
        netAmount: toDecimal(line.totals.netAmount),
        items: {
          create: line.items.map((item) => ({
            kind: item.kind,
            source: item.source,
            label: item.label,
            amount: toDecimal(item.amount),
            isTaxable: item.isTaxable,
            sortOrder: item.sortOrder,
            sourceComponentId: item.sourceComponentId ?? null,
            sourceAdvanceId: item.sourceAdvanceId ?? null,
          })),
        },
      },
    });
  }

  const runTotals = computeRunTotals(
    builtLines.map((l) => ({
      grossAmount: l.totals.grossAmount,
      deductionsTotal: l.totals.deductionsTotal,
      advanceRecoveryTotal: l.totals.advanceRecoveryTotal,
      netAmount: l.totals.netAmount,
    })),
  );

  await tx.payrollRun.update({
    where: { id: runId },
    data: {
      status: "GENERATED",
      currency: runCurrency,
      employeeCount: runTotals.employeeCount,
      grossTotal: toDecimal(runTotals.grossTotal),
      deductionTotal: toDecimal(runTotals.deductionTotal),
      advanceTotal: toDecimal(runTotals.advanceTotal),
      netTotal: toDecimal(runTotals.netTotal),
      generatedAt: new Date(),
    },
  });

  await appendPayrollRunEvent(tx, {
      runId,
      actorId,
      type: "GENERATED",
      meta: {
        employeeCount: runTotals.employeeCount,
        skippedCount: skipped.length,
        skipped,
        netTotal: runTotals.netTotal,
        periodId: run.periodId,
      } satisfies Prisma.InputJsonValue,
    });

  return { skipped };
}

async function loadGeneratedRun(runId: string) {
  const row = await prisma.payrollRun.findUnique({
    where: { id: runId },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}

export async function generatePayrollRun(actor: Actor, runId: string) {
  await assertGeneratePayroll(actor);

  await prisma.$transaction(async (tx) => {
    await generatePayrollRunInTransaction(tx, runId, actor.id);
  });

  const row = await loadGeneratedRun(runId);
  notifyPayrollGenerated(row, actor);
  return row;
}
