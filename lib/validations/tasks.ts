import {
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
} from "@prisma/client";
import { z } from "zod";

const optionalNullableDatetime = z
  .union([z.string().datetime(), z.null()])
  .optional();

export const createTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(10_000).nullable().optional(),
    dueAt: optionalNullableDatetime,
    reminderAt: optionalNullableDatetime,
    priority: z.nativeEnum(TaskPriority).optional(),
    recurrence: z.nativeEnum(TaskRecurrence).optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(10_000).nullable().optional(),
    dueAt: optionalNullableDatetime,
    reminderAt: optionalNullableDatetime,
    priority: z.nativeEnum(TaskPriority).optional(),
    recurrence: z.nativeEnum(TaskRecurrence).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.dueAt !== undefined ||
      data.reminderAt !== undefined ||
      data.priority !== undefined ||
      data.recurrence !== undefined,
    { message: "At least one field is required" },
  );

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  dueBefore: z.string().datetime().optional(),
  dueAfter: z.string().datetime().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;

export function parseOptionalDate(
  value: string | null | undefined,
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}
