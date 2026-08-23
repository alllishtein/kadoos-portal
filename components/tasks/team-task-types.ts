import type {
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
} from "@prisma/client";

import type { ChecklistItemDto, TaskFormValues } from "@/components/tasks/types";

export type TeamPersonDto = {
  id: string;
  name: string | null;
  role: string;
};

export type TeamTaskCommentDto = {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  author: TeamPersonDto;
};

export type TeamTaskFileDto = {
  id: string;
  fileName: string;
  mimeType: string | null;
  sizeBytes: number;
  createdAt: string;
  uploadedBy: TeamPersonDto;
};

export type TeamTaskDto = {
  id: string;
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
  createdById: string;
  assigneeId: string;
  departmentId: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: TeamPersonDto;
  assignee: TeamPersonDto;
  department: { id: string; nameFa: string } | null;
  checklistItems: ChecklistItemDto[];
  comments: TeamTaskCommentDto[];
  files: TeamTaskFileDto[];
  canManage: boolean;
  canWork: boolean;
};

export type TeamTaskFormValues = TaskFormValues & {
  assigneeId: string;
};

export type TeamTaskAssigneeOption = {
  id: string;
  name: string | null;
  role: string;
};
