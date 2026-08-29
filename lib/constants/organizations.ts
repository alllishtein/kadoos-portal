import type { CompanyKind } from "@prisma/client";

/** All enum values including legacy CONTRACTOR (for display of stale rows). */
export const COMPANY_KIND_LABELS_FA: Record<CompanyKind, string> = {
  CONSULTANT: "مشاور",
  CONTRACTOR: "مجری",
  DESIGN_SUPERVISOR: "طراح ناظر",
  EXECUTOR: "مجری",
  RETROFIT: "مقاوم‌سازی",
  GEOTECHNICAL: "ژئوتکنیک",
  LAB: "آزمایشگاه",
};

/** Assignable kinds in create/edit UI (multi-select). */
export const COMPANY_KIND_OPTIONS: CompanyKind[] = [
  "CONSULTANT",
  "DESIGN_SUPERVISOR",
  "EXECUTOR",
  "RETROFIT",
  "GEOTECHNICAL",
  "LAB",
];

export function normalizeCompanyKinds(kinds: CompanyKind[]): CompanyKind[] {
  const mapped = kinds.map((k) => (k === "CONTRACTOR" ? "EXECUTOR" : k));
  return Array.from(new Set(mapped));
}

export function primaryCompanyKind(kinds: CompanyKind[]): CompanyKind {
  const normalized = normalizeCompanyKinds(kinds);
  return normalized[0] ?? "CONSULTANT";
}
