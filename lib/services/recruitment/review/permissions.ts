import type { CooperationSubmissionStatus, Role } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { assertRecruitmentModule } from "@/lib/services/recruitment/permissions";
import { RecruitmentReviewError } from "./errors";

export function isReviewAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}

export function assertNotArchived(status: CooperationSubmissionStatus) {
  if (status === "ARCHIVED") {
    throw new RecruitmentReviewError("Submission is archived", "ARCHIVED");
  }
}

/** Status change: SUPER_ADMIN always; CRM only if assignee. */
export function canChangeStatus(
  actor: Actor,
  assignedReviewerId: string | null,
): boolean {
  if (actor.role === "SUPER_ADMIN") return true;
  if (actor.role === "CRM_SUPPORT_AGENT") {
    return assignedReviewerId === actor.id;
  }
  return false;
}

/** Assign reviewer: SUPER_ADMIN or CRM (not gated by assignee). */
export function canAssignReviewer(actor: Actor): boolean {
  return isReviewAdmin(actor.role);
}

/** Notes / interviews: CRM or admin; CRM may act without being assignee (editability), but archived blocked separately. */
export function canMutateReviewContent(actor: Actor): boolean {
  return isReviewAdmin(actor.role);
}

export async function assertCanChangeStatus(
  actor: Actor,
  assignedReviewerId: string | null,
) {
  await assertRecruitmentModule(actor);
  if (!canChangeStatus(actor, assignedReviewerId)) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReviewAdmin(actor: Actor) {
  await assertRecruitmentModule(actor);
  if (!isReviewAdmin(actor.role)) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
}
