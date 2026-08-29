import type { VisitDiscipline } from "@prisma/client";

import { VISIT_DISCIPLINE_LABELS_FA } from "@/lib/constants/finance";

/** Concrete disciplines (everything except the GENERAL sentinel). */
export const CONCRETE_VISIT_DISCIPLINES: VisitDiscipline[] = [
  "STRUCTURE",
  "ARCHITECTURE",
  "ELECTRICAL",
  "MECHANICAL",
];

/**
 * GENERAL means “all concrete disciplines”.
 * Stored value never keeps GENERAL alone — expands to the concrete set.
 */
export function expandVisitDisciplines(
  input: VisitDiscipline[],
): VisitDiscipline[] {
  if (input.length === 0) return [];
  if (input.includes("GENERAL")) {
    return [...CONCRETE_VISIT_DISCIPLINES];
  }
  return Array.from(new Set(input));
}

export function primaryVisitDiscipline(
  disciplines: VisitDiscipline[],
): VisitDiscipline {
  return disciplines[0] ?? "GENERAL";
}

export function isAllVisitDisciplines(disciplines: VisitDiscipline[]): boolean {
  return CONCRETE_VISIT_DISCIPLINES.every((d) => disciplines.includes(d));
}

export function formatVisitDisciplinesFa(
  disciplines: VisitDiscipline[] | null | undefined,
  fallback?: VisitDiscipline | null,
): string {
  const list =
    disciplines && disciplines.length > 0
      ? disciplines
      : fallback
        ? [fallback]
        : [];
  if (list.length === 0) return "—";
  return list.map((d) => VISIT_DISCIPLINE_LABELS_FA[d]).join(" · ");
}
