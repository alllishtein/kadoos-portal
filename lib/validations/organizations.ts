import { CompanyKind } from "@prisma/client";
import { z } from "zod";

import {
  normalizeCompanyKinds,
  primaryCompanyKind,
} from "@/lib/constants/organizations";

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

const optionalNullableArea = z.preprocess(
  (value) => {
    if (value === "" || value == null) return null;
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const n = Number(value.replace(/,/g, ""));
      return Number.isFinite(n) ? n : value;
    }
    return value;
  },
  z.number().nonnegative().max(1_000_000_000).nullable(),
);

const optionalNullableDateTime = z.preprocess(
  (value) => {
    if (value === "" || value == null) return null;
    return value;
  },
  z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable(),
);

const companyKindsSchema = z
  .array(z.nativeEnum(CompanyKind))
  .min(1)
  .transform((kinds) => normalizeCompanyKinds(kinds))
  .refine((kinds) => kinds.length > 0, { message: "kinds required" });

export const companyCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    nameEn: optionalNullableString,
    /** @deprecated prefer `kinds` */
    kind: z.nativeEnum(CompanyKind).optional(),
    kinds: companyKindsSchema.optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.kinds?.length && !data.kind) {
      ctx.addIssue({
        code: "custom",
        message: "kinds required",
        path: ["kinds"],
      });
    }
  })
  .transform((data) => {
    const kinds = data.kinds?.length
      ? data.kinds
      : normalizeCompanyKinds([data.kind!]);
    return {
      name: data.name,
      nameEn: data.nameEn,
      kinds,
      kind: primaryCompanyKind(kinds),
      sortOrder: data.sortOrder,
    };
  });

export const companyUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    nameEn: optionalNullableString.optional(),
    kind: z.nativeEnum(CompanyKind).optional(),
    kinds: companyKindsSchema.optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  })
  .transform((data) => {
    if (data.kinds?.length) {
      return {
        ...data,
        kinds: data.kinds,
        kind: primaryCompanyKind(data.kinds),
      };
    }
    if (data.kind) {
      const kinds = normalizeCompanyKinds([data.kind]);
      return { ...data, kinds, kind: primaryCompanyKind(kinds) };
    }
    return data;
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
  referrerName: optionalNullableString,
  approvedAreaM2: optionalNullableArea,
  executedAreaM2: optionalNullableArea,
  referredAt: optionalNullableDateTime,
  ownerApplicantName: optionalNullableString,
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
  referrerName: optionalNullableString.optional(),
  approvedAreaM2: optionalNullableArea.optional(),
  executedAreaM2: optionalNullableArea.optional(),
  referredAt: optionalNullableDateTime.optional(),
  ownerApplicantName: optionalNullableString.optional(),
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

/** Project media — same ceiling/types as site-visit report files (Stage 1 ops media). */
export const PROJECT_MEDIA_ALLOWED_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "doc",
  "docx",
  "mp4",
  "webm",
] as const;

export const PROJECT_MEDIA_ALLOWED_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "video/mp4",
  "video/webm",
]);

export const PROJECT_MEDIA_FILE_MAX_BYTES = 100 * 1024 * 1024;
