import { LicensedModule } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";

/** Ticket module license gate — call before role/visibility checks. */
export async function assertTicketsModule(actor: Actor) {
  void actor;
  await assertModuleLicensed(LicensedModule.TICKETS);
}
