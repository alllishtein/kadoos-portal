import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { assertCanWork } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function toggleTeamTaskChecklistItem(
  actor: Actor,
  taskId: string,
  itemId: string,
  isDone: boolean,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanWork(actor, existing);

  if (existing.status !== "PENDING") {
    throw new TeamTasksServiceError(
      "Only PENDING tasks can update checklist",
      "CONFLICT",
    );
  }

  const item = existing.checklistItems.find((row) => row.id === itemId);
  if (!item) throw new TeamTasksServiceError("Item not found", "NOT_FOUND");

  await prisma.teamTaskChecklistItem.update({
    where: { id: itemId },
    data: { isDone },
  });

  return getTeamTask(actor, taskId);
}
