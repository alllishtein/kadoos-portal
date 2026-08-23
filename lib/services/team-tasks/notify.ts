import { emitNotification } from "@/lib/services/notifications/emit";
import { formatPersianDate } from "@/lib/utils/persian-date";

export function teamTaskHref(taskId: string): string {
  return `/tasks?tab=team&highlight=${taskId}`;
}

function dueAtLabel(dueAt: Date | null): string {
  if (!dueAt) return "بدون مهلت";
  return formatPersianDate(dueAt);
}

const STATUS_FA: Record<string, string> = {
  PENDING: "در انتظار",
  DONE: "انجام شد",
  CANCELLED: "لغو شد",
};

async function safeEmit(
  label: string,
  input: Parameters<typeof emitNotification>[0],
) {
  try {
    await emitNotification(input);
  } catch (error) {
    console.error(`[team-tasks.notify] ${label}`, error);
  }
}

export async function notifyTeamTaskAssigned(input: {
  taskId: string;
  title: string;
  assigneeId: string;
  assigneeName: string;
  actorId: string;
}) {
  if (input.assigneeId === input.actorId) return;
  const href = teamTaskHref(input.taskId);
  await safeEmit("assigned", {
    recipientUserIds: [input.assigneeId],
    eventKey: "TEAM_TASK_ASSIGNED",
    vars: {
      taskTitle: input.title,
      assigneeName: input.assigneeName,
      href,
    },
    entityType: "TeamTask",
    entityId: input.taskId,
    href,
    actorUserId: input.actorId,
    channels: ["IN_APP", "EMAIL"],
    payload: { taskId: input.taskId },
  });
}

export async function notifyTeamTaskStatusChanged(input: {
  taskId: string;
  title: string;
  status: string;
  createdById: string;
  actorId: string;
}) {
  if (input.createdById === input.actorId) return;
  const href = teamTaskHref(input.taskId);
  await safeEmit("status", {
    recipientUserIds: [input.createdById],
    eventKey: "TEAM_TASK_STATUS_CHANGED",
    vars: {
      taskTitle: input.title,
      statusLabel: STATUS_FA[input.status] ?? input.status,
      href,
    },
    entityType: "TeamTask",
    entityId: input.taskId,
    href,
    actorUserId: input.actorId,
    channels: ["IN_APP", "EMAIL"],
    payload: { taskId: input.taskId, status: input.status },
  });
}

export async function notifyTeamTaskCommentAdded(input: {
  taskId: string;
  title: string;
  authorId: string;
  authorName: string;
  body: string;
  createdById: string;
  assigneeId: string;
}) {
  const recipients = [...new Set([input.createdById, input.assigneeId])].filter(
    (id) => id !== input.authorId,
  );
  if (recipients.length === 0) return;
  const href = teamTaskHref(input.taskId);
  const preview = input.body.slice(0, 140);
  await safeEmit("comment", {
    recipientUserIds: recipients,
    eventKey: "TEAM_TASK_COMMENT_ADDED",
    vars: {
      taskTitle: input.title,
      authorName: input.authorName,
      bodyPreview: preview,
      href,
    },
    entityType: "TeamTask",
    entityId: input.taskId,
    href,
    actorUserId: input.authorId,
    channels: ["IN_APP", "EMAIL"],
    payload: { taskId: input.taskId },
  });
}

export async function notifyTeamTaskReminder(task: {
  id: string;
  title: string;
  assigneeId: string;
  dueAt: Date | null;
}): Promise<{ notificationIds: string[] }> {
  const href = teamTaskHref(task.id);
  const result = await emitNotification({
    recipientUserIds: [task.assigneeId],
    eventKey: "TEAM_TASK_REMINDER",
    vars: {
      taskTitle: task.title,
      dueAtLabel: dueAtLabel(task.dueAt),
      href,
    },
    entityType: "TeamTask",
    entityId: task.id,
    href,
    channels: ["IN_APP", "EMAIL"],
    payload: {
      taskId: task.id,
      dueAt: task.dueAt?.toISOString() ?? null,
    },
  });
  if (result.skipped) {
    throw new Error("TEAM_TASK_REMINDER emit skipped (validation)");
  }
  if (result.created.length === 0) {
    throw new Error("TEAM_TASK_REMINDER emit created no notification rows");
  }
  return { notificationIds: result.created };
}
