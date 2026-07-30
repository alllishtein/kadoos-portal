import { TicketSource, TicketStatus, TicketPriority } from "@prisma/client";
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
  priority: z.nativeEnum(TicketPriority).optional(),
  dueAt: z.string().trim().optional().nullable(),
});

export const updateTicketMetaSchema = z.object({
  priority: z.nativeEnum(TicketPriority).optional(),
  dueAt: z.string().trim().optional().nullable(),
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

const bulkTicketIdsSchema = z
  .array(z.string().cuid())
  .min(1, "حداقل یک تیکت انتخاب کنید.")
  .max(50, "حداکثر ۵۰ تیکت در هر عملیات.");

export const bulkTicketActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SET_STATUS"),
    ticketIds: bulkTicketIdsSchema,
    status: z.nativeEnum(TicketStatus),
    markResolvedEvent: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("REASSIGN"),
    ticketIds: bulkTicketIdsSchema,
    departmentId: z.string().cuid().optional(),
    assignedToId: z.string().cuid().optional().nullable(),
  }),
  z.object({
    action: z.literal("CLOSE"),
    ticketIds: bulkTicketIdsSchema,
  }),
]);

export const addTicketReplySchema = z.object({
  body: z.string().trim().min(1).max(10_000),
  attachmentPath: z.string().min(1).max(500).optional().nullable(),
  attachmentName: z.string().min(1).max(255).optional().nullable(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketMetaInput = z.infer<typeof updateTicketMetaSchema>;
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;
export type ReassignTicketInput = z.infer<typeof reassignTicketSchema>;
export type BulkTicketActionInput = z.infer<typeof bulkTicketActionSchema>;
export type AddTicketReplyInput = z.infer<typeof addTicketReplySchema>;
