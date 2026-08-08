import { AccountKind, Role } from "@prisma/client";
import { z } from "zod";

import { isStaffRole } from "@/lib/constants/roles";
import { assertIranMobile, isValidIranMobile } from "@/lib/utils/mobile";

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

export const iranMobileSchema = z
  .string()
  .trim()
  .transform((value, ctx) => {
    try {
      return assertIranMobile(value);
    } catch {
      ctx.addIssue({ code: "custom", message: "INVALID_MOBILE" });
      return z.NEVER;
    }
  })
  .refine(isValidIranMobile, "INVALID_MOBILE");

export const staffRoleSchema = z.nativeEnum(Role).refine(isStaffRole);

export const userListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: optional(z.string().trim().max(100)),
  role: optional(z.nativeEnum(Role)),
  isActive: optional(z.enum(["true", "false"])),
});

export const userCreateSchema = z.object({
  mobile: iranMobileSchema,
  name: optionalNullableString,
  email: optional(
    z.preprocess(
      (value) => (value === "" || value == null ? undefined : value),
      z.string().trim().email().max(200).optional(),
    ),
  ),
  /** Preferred: AppRole pack (system or custom). Sets compatibility Role + appRoleId. */
  appRoleId: z.string().trim().min(1).max(64),
  accountKind: optional(z.nativeEnum(AccountKind)),
});

export const userUpdateSchema = z
  .object({
    name: optionalNullableString.optional(),
    email: z
      .preprocess(
        (value) => {
          if (value === "" || value == null) return null;
          return value;
        },
        z.string().trim().email().max(200).nullable(),
      )
      .optional(),
    accountKind: z
      .preprocess(
        (value) => (value === "" || value == null ? null : value),
        z.nativeEnum(AccountKind).nullable(),
      )
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.email !== undefined ||
      data.accountKind !== undefined,
    { message: "EMPTY_UPDATE" },
  );

export const userChangeRoleSchema = z.object({
  role: staffRoleSchema,
});

export const userPromoteSchema = z.object({
  role: staffRoleSchema,
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
