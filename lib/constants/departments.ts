import { z } from "zod";

export const DEPARTMENT_SLUGS = {
  GENERAL: "general",
  LEGAL: "legal",
} as const;

export type DepartmentSlug =
  (typeof DEPARTMENT_SLUGS)[keyof typeof DEPARTMENT_SLUGS];

export const departmentSlugSchema = z.enum([
  DEPARTMENT_SLUGS.GENERAL,
  DEPARTMENT_SLUGS.LEGAL,
]);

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
