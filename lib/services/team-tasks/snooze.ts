import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { TasksServiceError } from "@/lib/services/tasks/errors";
import { resolveSnoozeReminderAt } from "@/lib/services/tasks/snooze";

import { TeamTasksServiceError } from "./errors";
import { assertCanWork } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function snoozeTeamTask(
  actor: Actor,
  taskId: string,
  input: { preset: "HOUR" | "TOMORROW" | "CUSTOM"; reminderAt?: Date | null },
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanWork(actor, existing);

  if (existing.status !== "PENDING") {
    throw new TeamTasksServiceError(
      "Only PENDING tasks can be snoozed",
      "CONFLICT",
    );
  }

  let reminderAt: Date;
  try {
    reminderAt = resolveSnoozeReminderAt(input);
  } catch (error) {
    if (error instanceof TasksServiceError) {
      throw new TeamTasksServiceError(error.message, error.code);
    }
    throw error;
  }
  await prisma.teamTask.update({
    where: { id: taskId },
    data: { reminderAt, reminderSentAt: null },
  });

  return getTeamTask(actor, taskId);
}
