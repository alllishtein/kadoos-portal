import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import type { DbClient } from "@/lib/services/recruitment/repository";
import {
  payrollLineItemCreateSchema,
  payrollLineItemUpdateSchema,
  payrollLineNotesSchema,
} from "@/lib/validations/payroll";
import { computeLineTotals, computeRunTotals } from "../calc/totals";
import { PayrollServiceError } from "../errors";
import { assertAdjustPayrollRun } from "../permissions";
import { toDecimal } from "./repository";
import { assertCanAdjust } from "./status";

function isEditableItem(item: {
  source: string;
  kind: string;
}): boolean {
  return item.source === "MANUAL" || item.kind === "ADJUSTMENT";
}

async function recomputeRunTotals(tx: DbClient, runId: string) {
  const lines = await tx.payrollLine.findMany({
    where: { runId },
    select: {
      grossAmount: true,
      deductionsTotal: true,
      advanceRecoveryTotal: true,
      netAmount: true,
    },
  });

  const totals = computeRunTotals(
    lines.map((l) => ({
      grossAmount: Number(l.grossAmount),
      deductionsTotal: Number(l.deductionsTotal),
      advanceRecoveryTotal: Number(l.advanceRecoveryTotal),
      netAmount: Number(l.netAmount),
    })),
  );

  await tx.payrollRun.update({
    where: { id: runId },
    data: {
      employeeCount: totals.employeeCount,
      grossTotal: toDecimal(totals.grossTotal),
      deductionTotal: toDecimal(totals.deductionTotal),
      advanceTotal: toDecimal(totals.advanceTotal),
      netTotal: toDecimal(totals.netTotal),
    },
  });
}

async function recomputeLineAndRun(
  tx: DbClient,
  lineId: string,
  runId: string,
) {
  const items = await tx.payrollLineItem.findMany({
    where: { lineId },
    select: { kind: true, amount: true },
  });
  const totals = computeLineTotals(
    items.map((i) => ({ kind: i.kind, amount: Number(i.amount) })),
  );

  if (totals.netAmount < 0) {
    throw new PayrollServiceError("Line net cannot be negative", "VALIDATION");
  }

  await tx.payrollLine.update({
    where: { id: lineId },
    data: {
      earningsTotal: toDecimal(totals.earningsTotal),
      deductionsTotal: toDecimal(totals.deductionsTotal),
      advanceRecoveryTotal: toDecimal(totals.advanceRecoveryTotal),
      grossAmount: toDecimal(totals.grossAmount),
      netAmount: toDecimal(totals.netAmount),
    },
  });

  await recomputeRunTotals(tx, runId);
}

async function loadAdjustableLine(runId: string, lineId: string) {
  const line = await prisma.payrollLine.findFirst({
    where: { id: lineId, runId },
    include: {
      run: { select: { id: true, status: true } },
      items: true,
    },
  });
  if (!line) throw new PayrollServiceError("Not found", "NOT_FOUND");
  assertCanAdjust(line.run.status);
  return line;
}

export async function updatePayrollLineNotes(
  actor: Actor,
  runId: string,
  lineId: string,
  raw: unknown,
) {
  assertAdjustPayrollRun(actor);
  const parsed = payrollLineNotesSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }

  const line = await loadAdjustableLine(runId, lineId);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.payrollLine.update({
      where: { id: line.id },
      data: { notes: parsed.data.notes ?? null },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });

    await tx.payrollRunEvent.create({
      data: {
        runId,
        actorId: actor.id,
        type: "NOTES_UPDATED",
        meta: { lineId },
      },
    });

    return updated;
  });
}

export async function addPayrollLineItem(
  actor: Actor,
  runId: string,
  lineId: string,
  raw: unknown,
) {
  assertAdjustPayrollRun(actor);
  const parsed = payrollLineItemCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  if (data.source !== "MANUAL" && data.kind !== "ADJUSTMENT") {
    throw new PayrollServiceError(
      "Only MANUAL or ADJUSTMENT items can be added",
      "VALIDATION",
    );
  }

  const line = await loadAdjustableLine(runId, lineId);
  const maxSort = line.items.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    -1,
  );

  return prisma.$transaction(async (tx) => {
    const item = await tx.payrollLineItem.create({
      data: {
        lineId: line.id,
        kind: data.kind,
        source: data.source === "MANUAL" ? "MANUAL" : data.source,
        label: data.label,
        amount: toDecimal(data.amount),
        isTaxable: data.isTaxable ?? false,
        sortOrder: data.sortOrder ?? maxSort + 1,
      },
    });

    await recomputeLineAndRun(tx, line.id, runId);

    await tx.payrollRunEvent.create({
      data: {
        runId,
        actorId: actor.id,
        type: "LINE_ADJUSTED",
        meta: {
          action: "ADD_ITEM",
          lineId,
          itemId: item.id,
        } satisfies Prisma.InputJsonValue,
      },
    });

    return tx.payrollLine.findUniqueOrThrow({
      where: { id: line.id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
  });
}

export async function updatePayrollLineItem(
  actor: Actor,
  runId: string,
  lineId: string,
  itemId: string,
  raw: unknown,
) {
  assertAdjustPayrollRun(actor);
  const parsed = payrollLineItemUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }

  const line = await loadAdjustableLine(runId, lineId);
  const item = line.items.find((i) => i.id === itemId);
  if (!item) throw new PayrollServiceError("Item not found", "NOT_FOUND");
  if (!isEditableItem(item)) {
    throw new PayrollServiceError(
      "Generated items are immutable; use regenerate",
      "CONFLICT",
    );
  }

  const nextAmount =
    parsed.data.amount !== undefined ? parsed.data.amount : Number(item.amount);
  if (item.kind !== "ADJUSTMENT" && nextAmount < 0) {
    throw new PayrollServiceError(
      "Amount must be non-negative for non-ADJUSTMENT items",
      "VALIDATION",
    );
  }

  return prisma.$transaction(async (tx) => {
    await tx.payrollLineItem.update({
      where: { id: itemId },
      data: {
        ...(parsed.data.label !== undefined ? { label: parsed.data.label } : {}),
        ...(parsed.data.amount !== undefined
          ? { amount: toDecimal(parsed.data.amount) }
          : {}),
        ...(parsed.data.isTaxable !== undefined
          ? { isTaxable: parsed.data.isTaxable }
          : {}),
        ...(parsed.data.sortOrder !== undefined
          ? { sortOrder: parsed.data.sortOrder }
          : {}),
      },
    });

    await recomputeLineAndRun(tx, line.id, runId);

    await tx.payrollRunEvent.create({
      data: {
        runId,
        actorId: actor.id,
        type: "LINE_ADJUSTED",
        meta: {
          action: "UPDATE_ITEM",
          lineId,
          itemId,
        } satisfies Prisma.InputJsonValue,
      },
    });

    return tx.payrollLine.findUniqueOrThrow({
      where: { id: line.id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
  });
}

export async function deletePayrollLineItem(
  actor: Actor,
  runId: string,
  lineId: string,
  itemId: string,
) {
  assertAdjustPayrollRun(actor);

  const line = await loadAdjustableLine(runId, lineId);
  const item = line.items.find((i) => i.id === itemId);
  if (!item) throw new PayrollServiceError("Item not found", "NOT_FOUND");
  if (!isEditableItem(item)) {
    throw new PayrollServiceError(
      "Generated items are immutable; use regenerate",
      "CONFLICT",
    );
  }

  return prisma.$transaction(async (tx) => {
    await tx.payrollLineItem.delete({ where: { id: itemId } });
    await recomputeLineAndRun(tx, line.id, runId);

    await tx.payrollRunEvent.create({
      data: {
        runId,
        actorId: actor.id,
        type: "LINE_ADJUSTED",
        meta: {
          action: "DELETE_ITEM",
          lineId,
          itemId,
        } satisfies Prisma.InputJsonValue,
      },
    });

    return tx.payrollLine.findUniqueOrThrow({
      where: { id: line.id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
  });
}
