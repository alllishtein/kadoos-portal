import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";

import { AnalyticsServiceError } from "./errors";

export async function hasAnalyticsReadAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "analytics.read");
}

export async function assertAnalyticsReadAccess(actor: Actor): Promise<void> {
  if (!(await hasAnalyticsReadAccess(actor))) {
    throw new AnalyticsServiceError("Forbidden", "FORBIDDEN");
  }
}
