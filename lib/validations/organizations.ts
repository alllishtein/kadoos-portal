import { CompanyKind } from "@prisma/client";
import { z } from "zod";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    schema.optional(),
  );

const optionalNullableString = z.preprocess(
  (value) => {
    if (value === "" || value == null) return null;
    return value;
  },
  z.string().trim().max(200).nullable(),
);

export const companyCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameEn: optionalNullableString,
  kind: z.nativeEnum(CompanyKind),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
});

export const companyUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  nameEn: optionalNullableString.optional(),
  kind: z.nativeEnum(CompanyKind).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
});

export const companyListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: optional(z.string().trim().max(100)),
  kind: optional(z.nativeEnum(CompanyKind)),
  isActive: optional(z.enum(["true", "false"])),
});

export const projectCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  code: optionalNullableString,
  caseNumber: optionalNullableString,
  zone: optionalNullableString,
  companyId: z.preprocess(
    (value) => (value === "" || value == null ? null : value),
    z.string().cuid().nullable(),
  ),
});

export const projectUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  code: optionalNullableString.optional(),
  caseNumber: optionalNullableString.optional(),
  zone: optionalNullableString.optional(),
  companyId: z
    .preprocess(
      (value) => (value === "" || value == null ? null : value),
      z.string().cuid().nullable(),
    )
    .optional(),
});

export const projectListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: optional(z.string().trim().max(100)),
  companyId: optional(z.string().cuid()),
  isActive: optional(z.enum(["true", "false"])),
});

export const projectAssignmentCreateSchema = z.object({
  userId: z.string().cuid(),
});

export const departmentOperatorCreateSchema = z.object({
  userId: z.string().cuid(),
});

const departmentSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z][a-z0-9_-]{1,62}$/, "INVALID_SLUG");

export const departmentCreateSchema = z.object({
  nameFa: z.string().trim().min(1).max(120),
  slug: departmentSlugSchema,
  managerId: z
    .preprocess(
      (value) => (value === "" || value == null ? null : value),
      z.string().cuid().nullable(),
    )
    .optional(),
  defaultSlaHours: z
    .preprocess(
      (value) => {
        if (value === "" || value == null) return null;
        return value;
      },
      z.coerce.number().int().min(1).max(8760).nullable(),
    )
    .optional(),
});

export const departmentUpdateSchema = z
  .object({
    nameFa: z.string().trim().min(1).max(120).optional(),
    managerId: z
      .preprocess(
        (value) => (value === "" || value == null ? null : value),
        z.string().cuid().nullable(),
      )
      .optional(),
    defaultSlaHours: z
      .preprocess(
        (value) => {
          if (value === "" || value == null) return null;
          return value;
        },
        z.coerce.number().int().min(1).max(8760).nullable(),
      )
      .optional(),
  })
  .refine(
    (data) =>
      data.nameFa !== undefined ||
      data.managerId !== undefined ||
      data.defaultSlaHours !== undefined,
    { message: "EMPTY_UPDATE" },
  );

export type CompanyCreateInput = z.infer<typeof companyCreateSchema>;
export type CompanyUpdateInput = z.infer<typeof companyUpdateSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
export type DepartmentCreateInput = z.infer<typeof departmentCreateSchema>;
export type DepartmentUpdateInput = z.infer<typeof departmentUpdateSchema>;
