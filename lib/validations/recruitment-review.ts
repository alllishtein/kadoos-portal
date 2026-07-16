import { CooperationSubmissionStatus } from "@prisma/client";
import { z } from "zod";

export const changeStatusSchema = z.object({
  status: z.nativeEnum(CooperationSubmissionStatus),
});

export const assignReviewerSchema = z.object({
  assignedReviewerId: z.string().cuid().nullable(),
});

export const noteBodySchema = z.object({
  body: z.string().trim().min(1).max(10_000),
});

export const updateNoteSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
});

export const scheduleInterviewSchema = z.object({
  scheduledAt: z.string().datetime().or(z.string().min(1)),
  location: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(5_000).optional().nullable(),
});

export const updateInterviewSchema = z.object({
  scheduledAt: z.string().datetime().or(z.string().min(1)).optional(),
  location: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(5_000).optional().nullable(),
});

export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
export type AssignReviewerInput = z.infer<typeof assignReviewerSchema>;
export type NoteBodyInput = z.infer<typeof noteBodySchema>;
export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;
export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;
