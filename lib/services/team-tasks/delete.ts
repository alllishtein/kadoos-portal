import { prisma } from "@/lib/db/prisma";
import { getStorageProvider } from "@/lib/providers/storage";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertCanManage } from "./permissions";
import { getTeamTask } from "./queries";

export async function deleteTeamTask(
  actor: Actor,
  taskId: string,
): Promise<{ id: string }> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanManage(actor, existing);

  const paths = existing.files.map((file) => file.path);
  await prisma.teamTask.delete({ where: { id: taskId } });

  const storage = getStorageProvider();
  for (const path of paths) {
    try {
      await storage.delete(path);
    } catch (error) {
      console.error(`[team-tasks.delete] storage ${path}`, error);
    }
  }

  return { id: taskId };
}
