import {
  Discipline,
  LicenseCompetence,
  LicenseGrade,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
  UserProfileFileKind,
} from "@prisma/client";
import { z } from "zod";

const optionalNullableString = (max: number) =>
  z.preprocess(
    (value) => {
      if (value === "" || value == null) return null;
      return value;
    },
    z.string().trim().max(max).nullable(),
  );

const optionalNullableName = optionalNullableString(200);

export const selfProfileUpdateSchema = z
  .object({
    name: optionalNullableName.optional(),
    email: z
      .preprocess(
        (value) => {
          if (value === "" || value == null) return null;
          return value;
        },
        z.string().trim().email().max(200).nullable(),
      )
      .optional(),
    bio: optionalNullableString(1000).optional(),
    cityArea: optionalNullableString(120).optional(),
    tehranDistrict: optionalNullableString(8).optional(),
    titleFa: optionalNullableString(120).optional(),
    discipline: z.nativeEnum(Discipline).nullable().optional(),
    yearsExperience: z
      .preprocess(
        (value) => {
          if (value === "" || value == null) return null;
          return value;
        },
        z.coerce.number().int().min(0).max(60).nullable(),
      )
      .optional(),
    licenseCompetence: z.nativeEnum(LicenseCompetence).nullable().optional(),
    licenseGrade: z.nativeEnum(LicenseGrade).nullable().optional(),
    portfolioUrl: z
      .preprocess(
        (value) => {
          if (value === "" || value == null) return null;
          return value;
        },
        z.string().trim().url().max(500).nullable(),
      )
      .optional(),
    workSummary: optionalNullableString(2000).optional(),
    specialties: z.array(z.nativeEnum(SpecialtyCode)).max(20).optional(),
    softwareSkills: z
      .array(
        z.object({
          tool: z.nativeEnum(SoftwareTool),
          proficiency: z.nativeEnum(Proficiency),
        }),
      )
      .max(20)
      .optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "EMPTY_UPDATE" },
  );

export const AVATAR_ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AvatarMime = (typeof AVATAR_ALLOWED_MIME)[number];

/** Reject upload before optimize if larger than this. */
export const AVATAR_MAX_INPUT_BYTES = 5 * 1024 * 1024;
/** Soft cap after optimize (should rarely hit). */
export const AVATAR_MAX_BYTES = 512 * 1024;
export const AVATAR_OUTPUT_MIME = "image/webp" as const;
export const AVATAR_OUTPUT_EXT = "webp" as const;

export const AVATAR_EXT_BY_MIME: Record<AvatarMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function mimeFromAvatarPath(relativePath: string): string {
  const lower = relativePath.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

export const PROFILE_RESUME_ALLOWED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const PROFILE_FILE_MAX_BYTES = 8 * 1024 * 1024;

export const profileFileKindSchema = z.nativeEnum(UserProfileFileKind);

export const passwordSetSchema = z
  .object({
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "PASSWORD_MISMATCH",
    path: ["confirmPassword"],
  });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    password: z.string().min(8).max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "PASSWORD_MISMATCH",
    path: ["confirmPassword"],
  });

export const passwordLoginEnabledSchema = z.object({
  enabled: z.boolean(),
});

export type SelfProfileUpdateInput = z.infer<typeof selfProfileUpdateSchema>;
