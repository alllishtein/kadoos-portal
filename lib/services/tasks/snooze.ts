import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow } from "./queries";
import { addUtcDays } from "./recurrence";

export type SnoozePreset = "HOUR" | "TOMORROW" | "CUSTOM";

export type SnoozeTaskInput = {
  preset: SnoozePreset;
  reminderAt?: Date | null;
  now?: Date;
};

export function resolveSnoozeReminderAt(
  input: SnoozeTaskInput,
  now = input.now ?? new Date(),
): Date {
  if (input.preset === "HOUR") {
    return new Date(now.getTime() + 60 * 60 * 1000);
  }
  if (input.preset === "TOMORROW") {
    return addUtcDays(now, 1);
  }
  if (!input.reminderAt) {
    throw new TasksServiceError("Custom snooze needs reminderAt", "VALIDATION");
  }
  if (input.reminderAt.getTime() <= now.getTime()) {
    throw new TasksServiceError("Snooze time must be in the future", "VALIDATION");
  }
  return input.reminderAt;
}

/**
 * Moves reminderAt and clears reminderSentAt so cron can fire again.
 * Owner-scoped; PENDING only. Does not change dueAt.
 */
export async function snoozeTask(
  actor: Actor,
  taskId: string,
  input: SnoozeTaskInput,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  const existing = await getMyTask(actor, taskId);

  if (existing.status !== "PENDING") {
    throw new TasksServiceError(
      "Only PENDING tasks can be snoozed",
      "CONFLICT",
    );
  }

  const reminderAt = resolveSnoozeReminderAt(input, input.now);

  const result = await prisma.task.updateMany({
    where: { id: taskId, userId: actor.id, status: "PENDING" },
    data: {
      reminderAt,
      reminderSentAt: null,
    },
  });

  if (result.count === 0) {
    throw new TasksServiceError("Task not found", "NOT_FOUND");
  }

  return getMyTask(actor, taskId);
}
