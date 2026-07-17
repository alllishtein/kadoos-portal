import type { AdvanceLike, SnapshotItem } from "./types";

function toNumber(value: AdvanceLike["balance"]): number {
  if (typeof value === "number") return value;
  return Number(value);
}

/** DISBURSED advances with balance > 0 → ADVANCE_RECOVERY items (no mutation). */
export function buildAdvanceRecoveryItems(
  advances: AdvanceLike[],
  sortOrderStart: number,
): SnapshotItem[] {
  const items: SnapshotItem[] = [];
  let sortOrder = sortOrderStart;

  for (const advance of advances) {
    if (advance.status !== "DISBURSED") continue;
    const balance = toNumber(advance.balance);
    if (!(balance > 0)) continue;

    items.push({
      kind: "ADVANCE_RECOVERY",
      source: "ADVANCE",
      label: "بازپرداخت مساعده",
      amount: balance,
      isTaxable: false,
      sortOrder: sortOrder++,
      sourceAdvanceId: advance.id,
      sourceComponentId: null,
    });
  }

  return items;
}
