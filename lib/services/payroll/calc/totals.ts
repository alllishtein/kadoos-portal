import type { LineTotals, RunTotals, SnapshotItem } from "./types";

function toNumber(amount: SnapshotItem["amount"] | number): number {
  if (typeof amount === "number") return amount;
  return Number(amount);
}

/**
 * Pure totals from snapshot / persisted items.
 * - EARNING → earnings
 * - DEDUCTION → deductions
 * - ADVANCE_RECOVERY → advances
 * - ADJUSTMENT ≥ 0 → earnings; ADJUSTMENT < 0 → deductions (abs)
 */
export function computeLineTotals(
  items: Array<{ kind: SnapshotItem["kind"]; amount: number | string }>,
): LineTotals {
  let earningsTotal = 0;
  let deductionsTotal = 0;
  let advanceRecoveryTotal = 0;

  for (const item of items) {
    const amount = toNumber(item.amount as number);
    switch (item.kind) {
      case "EARNING":
        earningsTotal += amount;
        break;
      case "DEDUCTION":
        deductionsTotal += amount;
        break;
      case "ADVANCE_RECOVERY":
        advanceRecoveryTotal += amount;
        break;
      case "ADJUSTMENT":
        if (amount >= 0) earningsTotal += amount;
        else deductionsTotal += -amount;
        break;
      default:
        break;
    }
  }

  const grossAmount = earningsTotal;
  const netAmount = grossAmount - deductionsTotal - advanceRecoveryTotal;

  return {
    earningsTotal,
    deductionsTotal,
    advanceRecoveryTotal,
    grossAmount,
    netAmount,
  };
}

export function computeRunTotals(
  lines: Array<{
    grossAmount: number | string;
    deductionsTotal: number | string;
    advanceRecoveryTotal: number | string;
    netAmount: number | string;
  }>,
): RunTotals {
  let grossTotal = 0;
  let deductionTotal = 0;
  let advanceTotal = 0;
  let netTotal = 0;

  for (const line of lines) {
    grossTotal += toNumber(line.grossAmount as number);
    deductionTotal += toNumber(line.deductionsTotal as number);
    advanceTotal += toNumber(line.advanceRecoveryTotal as number);
    netTotal += toNumber(line.netAmount as number);
  }

  return {
    employeeCount: lines.length,
    grossTotal,
    deductionTotal,
    advanceTotal,
    netTotal,
  };
}

export function emptyRunTotals(): RunTotals {
  return {
    employeeCount: 0,
    grossTotal: 0,
    deductionTotal: 0,
    advanceTotal: 0,
    netTotal: 0,
  };
}
