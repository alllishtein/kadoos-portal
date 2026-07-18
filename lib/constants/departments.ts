export const DEPARTMENT_SLUGS = {
  GENERAL: "general",
  LEGAL: "legal",
} as const;

export type DepartmentSlug =
  (typeof DEPARTMENT_SLUGS)[keyof typeof DEPARTMENT_SLUGS];

export const DEPARTMENT_LABELS_FA: Record<DepartmentSlug, string> = {
  general: "اداری عمومی",
  legal: "انتظامی/حقوقی",
};

export const SEED_DEPARTMENTS: {
  slug: DepartmentSlug;
  nameFa: string;
}[] = [
  {
    slug: DEPARTMENT_SLUGS.GENERAL,
    nameFa: DEPARTMENT_LABELS_FA.general,
  },
  {
    slug: DEPARTMENT_SLUGS.LEGAL,
    nameFa: DEPARTMENT_LABELS_FA.legal,
  },
];
