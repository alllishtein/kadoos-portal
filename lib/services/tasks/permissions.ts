import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";

/** Confirms authenticated actor has `tasks.self` (universal per L1). */
export async function assertTasksAccess(actor: Actor): Promise<void> {
  if (!(await hasPermission(actor, "tasks.self"))) {
    throw new TasksServiceError("Forbidden", "FORBIDDEN");
  }
}
