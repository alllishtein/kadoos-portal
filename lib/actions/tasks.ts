"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { toggleTaskChecklistItem } from "@/lib/services/tasks/checklist";
import { cancelTask } from "@/lib/services/tasks/cancel";
import { completeTask } from "@/lib/services/tasks/complete";
import { reopenTask } from "@/lib/services/tasks/reopen";
import { createTask } from "@/lib/services/tasks/create";
import { deleteTask } from "@/lib/services/tasks/delete";
import { TasksServiceError } from "@/lib/services/tasks/errors";
import { snoozeTask } from "@/lib/services/tasks/snooze";
import { updateTask } from "@/lib/services/tasks/update";
import {
  createTaskSchema,
  parseOptionalDate,
  snoozeTaskSchema,
  toggleChecklistItemSchema,
  updateTaskSchema,
} from "@/lib/validations/tasks";

export type TasksActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "کار یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "این کار قابل تغییر نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): TasksActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof TasksServiceError) {
    return {
      ok: false,
      code: error.code,
      message: FA[error.code] ?? FA.INTERNAL,
    };
  }
  console.error("[tasks.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateTasks() {
  revalidatePath("/tasks");
  // Tasks M6 — expire short-TTL dashboard composition (today’s-tasks widget).
  revalidateDashboardCache();
}

export async function createTaskAction(raw: unknown): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const parsed = createTaskSchema.parse(raw);
    const task = await createTask(a, {
      title: parsed.title,
      description: parsed.description,
      dueAt: parseOptionalDate(parsed.dueAt),
      reminderAt: parseOptionalDate(parsed.reminderAt),
      priority: parsed.priority,
      recurrence: parsed.recurrence,
      checklistItems: parsed.checklistItems,
    });
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateTaskAction(
  taskId: string,
  raw: unknown,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const parsed = updateTaskSchema.parse(raw);
    const task = await updateTask(a, taskId, {
      title: parsed.title,
      description: parsed.description,
      dueAt: parseOptionalDate(parsed.dueAt),
      reminderAt: parseOptionalDate(parsed.reminderAt),
      priority: parsed.priority,
      recurrence: parsed.recurrence,
      checklistItems: parsed.checklistItems,
    });
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function completeTaskAction(
  taskId: string,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const task = await completeTask(a, taskId);
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function reopenTaskAction(
  taskId: string,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const task = await reopenTask(a, taskId);
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function cancelTaskAction(
  taskId: string,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const task = await cancelTask(a, taskId);
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function snoozeTaskAction(
  taskId: string,
  raw: unknown,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const parsed = snoozeTaskSchema.parse(raw);
    const task = await snoozeTask(a, taskId, {
      preset: parsed.preset,
      reminderAt: parseOptionalDate(parsed.reminderAt) ?? undefined,
    });
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function toggleTaskChecklistItemAction(
  taskId: string,
  itemId: string,
  raw: unknown,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const parsed = toggleChecklistItemSchema.parse(raw);
    const task = await toggleTaskChecklistItem(a, taskId, itemId, parsed.isDone);
    revalidateTasks();
    return { ok: true, data: serializeTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteTaskAction(
  taskId: string,
): Promise<TasksActionResult> {
  try {
    const a = await actor();
    const result = await deleteTask(a, taskId);
    revalidateTasks();
    return { ok: true, data: result };
  } catch (error) {
    return mapError(error);
  }
}

function serializeTask(task: {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  dueAt: Date | null;
  reminderAt: Date | null;
  reminderSentAt: Date | null;
  priority: string;
  status: string;
  recurrence: string;
  completedAt: Date | null;
  parentTaskId: string | null;
  createdAt: Date;
  updatedAt: Date;
  checklistItems?: Array<{
    id: string;
    title: string;
    isDone: boolean;
    sortOrder: number;
  }>;
}) {
  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    description: task.description,
    dueAt: task.dueAt?.toISOString() ?? null,
    reminderAt: task.reminderAt?.toISOString() ?? null,
    reminderSentAt: task.reminderSentAt?.toISOString() ?? null,
    priority: task.priority,
    status: task.status,
    recurrence: task.recurrence,
    completedAt: task.completedAt?.toISOString() ?? null,
    parentTaskId: task.parentTaskId,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    checklistItems: (task.checklistItems ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      isDone: item.isDone,
      sortOrder: item.sortOrder,
    })),
  };
}
