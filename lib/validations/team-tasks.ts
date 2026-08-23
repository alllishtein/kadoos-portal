import {
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
} from "@prisma/client";
import { z } from "zod";

const optionalNullableDatetime = z
  .union([z.string().datetime(), z.null()])
  .optional();

const checklistItemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  isDone: z.boolean().optional(),
});

export const createTeamTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(10_000).nullable().optional(),
    assigneeId: z.string().trim().min(1),
    dueAt: optionalNullableDatetime,
    reminderAt: optionalNullableDatetime,
    priority: z.nativeEnum(TaskPriority).optional(),
    recurrence: z.nativeEnum(TaskRecurrence).optional(),
    checklistItems: z.array(checklistItemSchema).max(20).optional(),
  })
  .strict();

export const updateTeamTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(10_000).nullable().optional(),
    assigneeId: z.string().trim().min(1).optional(),
    dueAt: optionalNullableDatetime,
    reminderAt: optionalNullableDatetime,
    priority: z.nativeEnum(TaskPriority).optional(),
    recurrence: z.nativeEnum(TaskRecurrence).optional(),
    checklistItems: z.array(checklistItemSchema).max(20).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.assigneeId !== undefined ||
      data.dueAt !== undefined ||
      data.reminderAt !== undefined ||
      data.priority !== undefined ||
      data.recurrence !== undefined ||
      data.checklistItems !== undefined,
    { message: "At least one field is required" },
  );

export const snoozeTeamTaskSchema = z
  .object({
    preset: z.enum(["HOUR", "TOMORROW", "CUSTOM"]),
    reminderAt: optionalNullableDatetime,
  })
  .strict()
  .refine(
    (data) => data.preset !== "CUSTOM" || Boolean(data.reminderAt),
    { message: "Custom snooze needs reminderAt" },
  );

export const toggleTeamChecklistItemSchema = z
  .object({
    isDone: z.boolean(),
  })
  .strict();

export const teamTaskCommentSchema = z
  .object({
    body: z.string().trim().min(1).max(5_000),
  })
  .strict();

export const listTeamTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  view: z.enum(["all", "assignedToMe", "assignedByMe"]).default("all"),
  assigneeId: z.string().trim().min(1).optional(),
});

export type CreateTeamTaskInput = z.infer<typeof createTeamTaskSchema>;
export type UpdateTeamTaskInput = z.infer<typeof updateTeamTaskSchema>;
export type ListTeamTasksQuery = z.infer<typeof listTeamTasksQuerySchema>;

export function parseOptionalDate(
  value: string | null | undefined,
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}

export const TEAM_TASK_ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
] as const;

export const TEAM_TASK_ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

export const TEAM_TASK_FILE_MAX_BYTES = 10 * 1024 * 1024;
