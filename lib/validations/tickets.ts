import { TicketSource, TicketStatus } from "@prisma/client";
import { z } from "zod";

export const createTicketSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  body: z.string().trim().min(1).max(10_000),
  departmentId: z.string().cuid().optional(),
  departmentSlug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_-]{1,62}$/)
    .optional(),
  source: z.nativeEnum(TicketSource).default(TicketSource.MANUAL),
  companyId: z.string().cuid().optional().nullable(),
  cooperationSubmissionId: z.string().cuid().optional().nullable(),
  assignedToId: z.string().cuid().optional().nullable(),
});

export const updateTicketStatusSchema = z.object({
  status: z.nativeEnum(TicketStatus),
  /** When true and moving toward done-waiting, also emit RESOLVED event (status stays PENDING/CLOSED). */
  markResolvedEvent: z.boolean().optional(),
});

export const reassignTicketSchema = z.object({
  departmentId: z.string().cuid().optional(),
  assignedToId: z.string().cuid().optional().nullable(),
});

export const addTicketReplySchema = z.object({
  body: z.string().trim().min(1).max(10_000),
  attachmentPath: z.string().min(1).max(500).optional().nullable(),
  attachmentName: z.string().min(1).max(255).optional().nullable(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;
export type ReassignTicketInput = z.infer<typeof reassignTicketSchema>;
export type AddTicketReplyInput = z.infer<typeof addTicketReplySchema>;
