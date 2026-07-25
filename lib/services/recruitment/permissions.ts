import { LicensedModule } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import { RecruitmentServiceError } from "./errors";

export async function assertRecruitmentModule(actor: Actor) {
  void actor;
  await assertModuleLicensed(LicensedModule.RECRUITMENT);
}

export async function assertRecruitmentOwner(actor: Actor, userId: string | null) {
  await assertRecruitmentModule(actor);
  if (!userId || userId !== actor.id) {
    throw new RecruitmentServiceError("Forbidden", "FORBIDDEN");
  }
}
