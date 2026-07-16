import { z } from "zod";
import {
  FieldMissionStatus,
  MissionAgency,
  MissionParticipantRole,
  SiteVisitStatus,
  VisitDiscipline,
} from "@prisma/client";

export const createMissionSchema = z.object({
  agency: z.nativeEnum(MissionAgency),
  companyId: z.string().cuid().nullable().optional(),
  companyLabel: z.string().trim().max(200).nullable().optional(),
  scheduledAt: z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable()
    .optional(),
  departedAt: z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable()
    .optional(),
  returnedAt: z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable()
    .optional(),
  notes: z.string().trim().max(5000).nullable().optional(),
  status: z.nativeEnum(FieldMissionStatus).optional(),
});

export const updateMissionSchema = createMissionSchema.partial();

export const missionFilterSchema = z.object({
  status: z.nativeEnum(FieldMissionStatus).optional(),
  participantId: z.string().cuid().optional(),
  companyId: z.string().cuid().optional(),
  agency: z.nativeEnum(MissionAgency).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  q: z.string().trim().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
});

export const missionParticipantSchema = z.object({
  userId: z.string().cuid(),
  role: z.nativeEnum(MissionParticipantRole).optional(),
});

export const missionCommentSchema = z.object({
  body: z.string().trim().min(1).max(5000),
});

export const missionStatusSchema = z.object({
  status: z.nativeEnum(FieldMissionStatus),
});

export const createSiteVisitSchema = z.object({
  projectId: z.string().cuid(),
  discipline: z.nativeEnum(VisitDiscipline),
  scheduledAt: z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable()
    .optional(),
  visitedAt: z
    .string()
    .datetime()
    .or(z.string().min(1))
    .nullable()
    .optional(),
  summary: z.string().trim().max(5000).nullable().optional(),
  status: z.nativeEnum(SiteVisitStatus).optional(),
});

export const updateSiteVisitSchema = createSiteVisitSchema
  .omit({ projectId: true })
  .partial()
  .extend({
    projectId: z.string().cuid().optional(),
  });

export const siteVisitFilterSchema = z.object({
  status: z.nativeEnum(SiteVisitStatus).optional(),
  projectId: z.string().cuid().optional(),
  participantId: z.string().cuid().optional(),
  discipline: z.nativeEnum(VisitDiscipline).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  q: z.string().trim().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
});

export const siteVisitParticipantSchema = z.object({
  userId: z.string().cuid(),
});

export const siteVisitReportSchema = z.object({
  notes: z.string().trim().min(1).max(10000),
});

export const siteVisitStatusSchema = z.object({
  status: z.nativeEnum(SiteVisitStatus),
});

export const SITE_VISIT_ALLOWED_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "doc",
  "docx",
] as const;

export const SITE_VISIT_ALLOWED_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const SITE_VISIT_FILE_MAX_BYTES = 10 * 1024 * 1024;

export type CreateMissionInput = z.infer<typeof createMissionSchema>;
export type UpdateMissionInput = z.infer<typeof updateMissionSchema>;
export type MissionFilters = z.infer<typeof missionFilterSchema>;
export type CreateSiteVisitInput = z.infer<typeof createSiteVisitSchema>;
export type UpdateSiteVisitInput = z.infer<typeof updateSiteVisitSchema>;
export type SiteVisitFilters = z.infer<typeof siteVisitFilterSchema>;
