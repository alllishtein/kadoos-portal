import { z } from "zod";
import { Role } from "@prisma/client";

import { isPermissionKey } from "@/lib/auth/permissions/catalog";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    schema.optional(),
  );

export const appRoleCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_.-]{1,62}$/, "INVALID_CODE"),
  nameFa: z.string().trim().min(1).max(120),
  description: optional(z.string().trim().max(500)),
  compatibilityRole: z
    .nativeEnum(Role)
    .refine((role) => role !== "SUPER_ADMIN", "SUPER_ADMIN_NOT_ALLOWED"),
  permissionKeys: z.array(z.string()).default([]),
});

export const appRoleUpdateSchema = z
  .object({
    nameFa: z.string().trim().min(1).max(120).optional(),
    description: optional(z.string().trim().max(500).nullable()),
    compatibilityRole: z
      .nativeEnum(Role)
      .refine((role) => role !== "SUPER_ADMIN", "SUPER_ADMIN_NOT_ALLOWED")
      .optional(),
  })
  .refine(
    (data) =>
      data.nameFa !== undefined ||
      data.description !== undefined ||
      data.compatibilityRole !== undefined,
    { message: "EMPTY_UPDATE" },
  );

export const appRolePermissionsSchema = z.object({
  permissionKeys: z
    .array(z.string())
    .max(200)
    .superRefine((keys, ctx) => {
      for (const key of keys) {
        if (!isPermissionKey(key)) {
          ctx.addIssue({
            code: "custom",
            message: `UNKNOWN_PERMISSION:${key}`,
          });
        }
      }
    }),
});

export const assignAppRoleSchema = z.object({
  appRoleId: z.string().cuid(),
});

export type AppRoleCreateInput = z.infer<typeof appRoleCreateSchema>;
export type AppRoleUpdateInput = z.infer<typeof appRoleUpdateSchema>;
