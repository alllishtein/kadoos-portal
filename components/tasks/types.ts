import type {
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
} from "@prisma/client";

export type ChecklistItemDto = {
  id: string;
  title: string;
  isDone: boolean;
  sortOrder: number;
};

/** Client-safe task DTO (ISO date strings). */
export type TaskDto = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  reminderAt: string | null;
  reminderSentAt: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  recurrence: TaskRecurrence;
  completedAt: string | null;
  parentTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  checklistItems: ChecklistItemDto[];
};

export type TaskFormValues = {
  title: string;
  description: string;
  dueAt: string;
  reminderAt: string;
  priority: TaskPriority;
  recurrence: TaskRecurrence;
  checklistItems: Array<{ title: string; isDone: boolean }>;
};
