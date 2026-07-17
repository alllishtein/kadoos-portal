import type {
  CompensationProfileLike,
  SnapshotItem,
} from "./types";

const EARNING_TYPES = new Set([
  "ALLOWANCE",
  "OVERTIME",
  "BONUS",
  "OTHER_EARNING",
]);

const DEDUCTION_TYPES = new Set(["TAX", "INSURANCE", "OTHER_DEDUCTION"]);

function toNumber(
  value: CompensationProfileLike["baseSalary"],
): number {
  if (typeof value === "number") return value;
  return Number(value);
}

/**
 * Among profiles overlapping [periodStart, periodEnd], pick latest effectiveFrom.
 * Overlap: effectiveFrom <= endDate AND (effectiveTo == null OR effectiveTo >= startDate)
 */
export function pickCompensationProfile(
  profiles: CompensationProfileLike[],
  periodStart: Date,
  periodEnd: Date,
): CompensationProfileLike | null {
  const overlapping = profiles.filter((p) => {
    if (p.effectiveFrom > periodEnd) return false;
    if (p.effectiveTo != null && p.effectiveTo < periodStart) return false;
    return true;
  });

  if (overlapping.length === 0) return null;

  overlapping.sort(
    (a, b) => b.effectiveFrom.getTime() - a.effectiveFrom.getTime(),
  );
  return overlapping[0] ?? null;
}

/** Map compensation master data → snapshot items (base + components). */
export function buildCompensationItems(
  profile: CompensationProfileLike,
): { baseSalary: number; items: SnapshotItem[] } {
  const baseSalary = toNumber(profile.baseSalary);
  const items: SnapshotItem[] = [];
  let sortOrder = 0;

  items.push({
    kind: "EARNING",
    source: "BASE_SALARY",
    label: "حقوق پایه",
    amount: baseSalary,
    isTaxable: true,
    sortOrder: sortOrder++,
    sourceComponentId: null,
    sourceAdvanceId: null,
  });

  const components = [...profile.components].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  for (const component of components) {
    const amount = toNumber(component.amount);
    if (component.type === "BASE_SALARY") {
      // Profile.baseSalary is authoritative; skip duplicate component rows.
      continue;
    }
    if (EARNING_TYPES.has(component.type)) {
      items.push({
        kind: "EARNING",
        source: "COMPENSATION_COMPONENT",
        label: component.label,
        amount,
        isTaxable: component.isTaxable,
        sortOrder: sortOrder++,
        sourceComponentId: component.id,
        sourceAdvanceId: null,
      });
      continue;
    }
    if (DEDUCTION_TYPES.has(component.type)) {
      items.push({
        kind: "DEDUCTION",
        source: "COMPENSATION_COMPONENT",
        label: component.label,
        amount,
        isTaxable: component.isTaxable,
        sortOrder: sortOrder++,
        sourceComponentId: component.id,
        sourceAdvanceId: null,
      });
    }
  }

  return { baseSalary, items };
}
