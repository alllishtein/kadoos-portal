"use server";

import { revalidatePath } from "next/cache";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { addTeamTaskComment } from "@/lib/services/team-tasks/comments";
import { cancelTeamTask } from "@/lib/services/team-tasks/cancel";
import { toggleTeamTaskChecklistItem } from "@/lib/services/team-tasks/checklist";
import { completeTeamTask } from "@/lib/services/team-tasks/complete";
import { createTeamTask } from "@/lib/services/team-tasks/create";
import { deleteTeamTask } from "@/lib/services/team-tasks/delete";
import { TeamTasksServiceError } from "@/lib/services/team-tasks/errors";
import {
  deleteTeamTaskFile,
  uploadTeamTaskFile,
} from "@/lib/services/team-tasks/files";
import { type TeamTaskRow } from "@/lib/services/team-tasks/queries";
import { reopenTeamTask } from "@/lib/services/team-tasks/reopen";
import { snoozeTeamTask } from "@/lib/services/team-tasks/snooze";
import { updateTeamTask } from "@/lib/services/team-tasks/update";
import {
  createTeamTaskSchema,
  parseOptionalDate,
  snoozeTeamTaskSchema,
  teamTaskCommentSchema,
  toggleTeamChecklistItemSchema,
  updateTeamTaskSchema,
} from "@/lib/validations/team-tasks";

export type TeamTasksActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "کار تیمی یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "این کار قابل تغییر نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function mapError(error: unknown): TeamTasksActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof TeamTasksServiceError) {
    return {
      ok: false,
      code: error.code,
      message: FA[error.code] ?? FA.INTERNAL,
    };
  }
  console.error("[team-tasks.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateTeamTasks() {
  revalidatePath("/tasks");
}

function serializeTeamTask(task: TeamTaskRow) {
  return {
    id: task.id,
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
    createdById: task.createdById,
    assigneeId: task.assigneeId,
    departmentId: task.departmentId,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    createdBy: task.createdBy,
    assignee: task.assignee,
    department: task.department,
    checklistItems: task.checklistItems.map((item) => ({
      id: item.id,
      title: item.title,
      isDone: item.isDone,
      sortOrder: item.sortOrder,
    })),
    comments: task.comments.map((row) => ({
      id: row.id,
      authorId: row.authorId,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      author: row.author,
    })),
    files: task.files.map((row) => ({
      id: row.id,
      fileName: row.fileName,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      createdAt: row.createdAt.toISOString(),
      uploadedBy: row.uploadedBy,
    })),
  };
}

export async function createTeamTaskAction(
  raw: unknown,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const parsed = createTeamTaskSchema.parse(raw);
    const task = await createTeamTask(a, {
      title: parsed.title,
      description: parsed.description,
      assigneeId: parsed.assigneeId,
      dueAt: parseOptionalDate(parsed.dueAt),
      reminderAt: parseOptionalDate(parsed.reminderAt),
      priority: parsed.priority,
      recurrence: parsed.recurrence,
      checklistItems: parsed.checklistItems,
    });
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateTeamTaskAction(
  taskId: string,
  raw: unknown,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const parsed = updateTeamTaskSchema.parse(raw);
    const task = await updateTeamTask(a, taskId, {
      title: parsed.title,
      description: parsed.description,
      assigneeId: parsed.assigneeId,
      dueAt: parseOptionalDate(parsed.dueAt),
      reminderAt: parseOptionalDate(parsed.reminderAt),
      priority: parsed.priority,
      recurrence: parsed.recurrence,
      checklistItems: parsed.checklistItems,
    });
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function completeTeamTaskAction(
  taskId: string,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const task = await completeTeamTask(a, taskId);
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function reopenTeamTaskAction(
  taskId: string,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const task = await reopenTeamTask(a, taskId);
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function cancelTeamTaskAction(
  taskId: string,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const task = await cancelTeamTask(a, taskId);
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteTeamTaskAction(
  taskId: string,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const result = await deleteTeamTask(a, taskId);
    revalidateTeamTasks();
    return { ok: true, data: result };
  } catch (error) {
    return mapError(error);
  }
}

export async function snoozeTeamTaskAction(
  taskId: string,
  raw: unknown,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const parsed = snoozeTeamTaskSchema.parse(raw);
    const task = await snoozeTeamTask(a, taskId, {
      preset: parsed.preset,
      reminderAt: parseOptionalDate(parsed.reminderAt) ?? undefined,
    });
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function toggleTeamTaskChecklistItemAction(
  taskId: string,
  itemId: string,
  raw: unknown,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const parsed = toggleTeamChecklistItemSchema.parse(raw);
    const task = await toggleTeamTaskChecklistItem(
      a,
      taskId,
      itemId,
      parsed.isDone,
    );
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function addTeamTaskCommentAction(
  taskId: string,
  raw: unknown,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const parsed = teamTaskCommentSchema.parse(raw);
    const task = await addTeamTaskComment(a, taskId, parsed.body);
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function uploadTeamTaskFileAction(
  taskId: string,
  formData: FormData,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, code: "VALIDATION", message: FA.VALIDATION };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const task = await uploadTeamTaskFile(a, taskId, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteTeamTaskFileAction(
  taskId: string,
  fileId: string,
): Promise<TeamTasksActionResult> {
  try {
    const a = await actor();
    const task = await deleteTeamTaskFile(a, taskId, fileId);
    revalidateTeamTasks();
    return { ok: true, data: serializeTeamTask(task) };
  } catch (error) {
    return mapError(error);
  }
}
