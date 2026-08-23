import { isExternalPortalRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertTeamTasksRead, canAssignTo } from "./permissions";

export async function listEligibleTeamTaskAssignees(actor: Actor) {
  await assertTeamTasksRead(actor);

  const users = await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  const staff = users.filter((user) => !isExternalPortalRole(user.role));
  const eligible: typeof staff = [];
  for (const user of staff) {
    if (await canAssignTo(actor, user.id)) {
      eligible.push(user);
    }
  }
  return eligible;
}
