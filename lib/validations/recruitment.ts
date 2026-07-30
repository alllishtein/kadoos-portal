import {
  CooperationSubmissionFileType,
  CooperationSubmissionStatus,
  CooperationType,
  Discipline,
  LicenseGrade,
  OfficeDistance,
  Proficiency,
  SoftwareTool,
  SpecialtyCode,
  TicketStatus,
} from "@prisma/client";
import { z } from "zod";

import { SPECIALTIES_BY_DISCIPLINE } from "@/lib/constants/recruitment";
import { normalizeMobile, isValidIranMobile } from "@/lib/utils/mobile";

export const tehranDistrictCodeSchema = z.enum([
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
]);

export const disciplineSlugSchema = z.enum([
  "architecture",
  "structure",
  "mechanical",
  "electrical",
]);

export type DisciplineSlug = z.infer<typeof disciplineSlugSchema>;

export const DISCIPLINE_FROM_SLUG: Record<DisciplineSlug, Discipline> = {
  architecture: Discipline.ARCHITECTURE,
  structure: Discipline.STRUCTURE,
  mechanical: Discipline.MECHANICAL,
  electrical: Discipline.ELECTRICAL,
};

export const SLUG_FROM_DISCIPLINE: Record<Discipline, DisciplineSlug> = {
  ARCHITECTURE: "architecture",
  STRUCTURE: "structure",
  MECHANICAL: "mechanical",
  ELECTRICAL: "electrical",
};

const mobileSchema = z
  .string()
  .trim()
  .transform((v) => normalizeMobile(v))
  .refine((v) => isValidIranMobile(v), { message: "INVALID_MOBILE" });

const licenseMatrixCompetenceSchema = z.enum(["DESIGN", "SUPERVISION"]);

const licenseEntrySchema = z.object({
  competence: licenseMatrixCompetenceSchema,
  grade: z.nativeEnum(LicenseGrade).nullable(),
});

export const draftPatchSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  mobile: mobileSchema.optional(),
  email: z.string().trim().email().max(200).optional().nullable().or(z.literal("")),
  cityArea: z.string().trim().max(200).optional().nullable(),
  tehranDistrict: tehranDistrictCodeSchema.optional().nullable(),
  officeDistance: z.nativeEnum(OfficeDistance).optional().nullable(),
  yearsExperience: z.number().int().min(0).max(80).optional().nullable(),
  licenseEntries: z.array(licenseEntrySchema).optional(),
  proposedRateToman: z.number().int().min(0).max(1_000_000_000).optional().nullable(),
  portfolioUrl: z.string().trim().url().max(500).optional().nullable().or(z.literal("")),
  notes: z.string().trim().max(5_000).optional().nullable(),
  cooperationTypes: z.array(z.nativeEnum(CooperationType)).optional(),
  specialties: z.array(z.nativeEnum(SpecialtyCode)).optional(),
  softwareSkills: z
    .array(
      z.object({
        software: z.nativeEnum(SoftwareTool),
        proficiency: z.nativeEnum(Proficiency),
      }),
    )
    .optional(),
});

export const submitDraftSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    mobile: mobileSchema,
    email: z
      .string()
      .trim()
      .email()
      .max(200)
      .optional()
      .nullable()
      .or(z.literal("")),
    cityArea: z.string().trim().max(200).optional().nullable(),
    tehranDistrict: tehranDistrictCodeSchema.optional().nullable(),
    officeDistance: z.nativeEnum(OfficeDistance).optional().nullable(),
    yearsExperience: z.number().int().min(0).max(80).optional().nullable(),
    licenseEntries: z.array(licenseEntrySchema).default([]),
    proposedRateToman: z.number().int().min(0).max(1_000_000_000).optional().nullable(),
    portfolioUrl: z
      .string()
      .trim()
      .url()
      .max(500)
      .optional()
      .nullable()
      .or(z.literal("")),
    notes: z.string().trim().max(5_000).optional().nullable(),
    cooperationTypes: z.array(z.nativeEnum(CooperationType)).min(1),
    specialties: z.array(z.nativeEnum(SpecialtyCode)).min(1),
    softwareSkills: z
      .array(
        z.object({
          software: z.nativeEnum(SoftwareTool),
          proficiency: z.nativeEnum(Proficiency),
        }),
      )
      .default([]),
    discipline: z.nativeEnum(Discipline),
  })
  .superRefine((data, ctx) => {
    const allowed = SPECIALTIES_BY_DISCIPLINE[data.discipline];
    for (const s of data.specialties) {
      if (!allowed.includes(s)) {
        ctx.addIssue({
          code: "custom",
          message: "INVALID_SPECIALTY",
          path: ["specialties"],
        });
        break;
      }
    }
    const needsSoftware = data.specialties.includes(SpecialtyCode.ARCH_3D_RENDER);
    if (needsSoftware && data.softwareSkills.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "SOFTWARE_REQUIRED",
        path: ["softwareSkills"],
      });
    }
    if (!needsSoftware && data.softwareSkills.length > 0) {
      ctx.addIssue({
        code: "custom",
        message: "SOFTWARE_NOT_ALLOWED",
        path: ["softwareSkills"],
      });
    }
  });

export const adminRecruitmentFilterSchema = z.object({
  discipline: z.nativeEnum(Discipline).optional(),
  specialty: z.nativeEnum(SpecialtyCode).optional(),
  software: z.nativeEnum(SoftwareTool).optional(),
  proficiency: z.nativeEnum(Proficiency).optional(),
  district: tehranDistrictCodeSchema.optional(),
  status: z.nativeEnum(CooperationSubmissionStatus).optional(),
  ticketStatus: z.nativeEnum(TicketStatus).optional(),
  hasTicket: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  createdFrom: z.string().optional(),
  createdTo: z.string().optional(),
  q: z.string().trim().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
});

export const ALLOWED_UPLOAD_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
] as const;

export const ALLOWED_UPLOAD_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

export const FILE_LIMITS = {
  RESUME: { maxBytes: 10 * 1024 * 1024, maxCount: 1 },
  CERTIFICATE: { maxBytes: 5 * 1024 * 1024, maxCount: 10 },
} as const satisfies Record<
  CooperationSubmissionFileType,
  { maxBytes: number; maxCount: number }
>;

export type DraftPatchInput = z.infer<typeof draftPatchSchema>;
export type SubmitDraftInput = z.infer<typeof submitDraftSchema>;
export type AdminRecruitmentFilters = z.infer<typeof adminRecruitmentFilterSchema>;
