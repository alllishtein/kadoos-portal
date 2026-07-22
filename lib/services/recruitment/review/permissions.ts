import type { CooperationSubmissionStatus, Role } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions/resolve";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentReviewError } from "./errors";

/** @deprecated Prefer async hasReviewAdminAccess(actor). */
export function isReviewAdmin(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}

export async function hasReviewAdminAccess(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "recruitment.review");
}

export function assertNotArchived(status: CooperationSubmissionStatus) {
  if (status === "ARCHIVED") {
    throw new RecruitmentReviewError("Submission is archived", "ARCHIVED");
  }
}

/** Status change: review permission required; CRM agents only if assignee. */
export async function canChangeStatus(
  actor: Actor,
  assignedReviewerId: string | null,
): Promise<boolean> {
  if (!(await hasPermission(actor, "recruitment.review"))) return false;
  if (actor.role === "CRM_SUPPORT_AGENT") {
    return assignedReviewerId === actor.id;
  }
  return true;
}

export async function canAssignReviewer(actor: Actor): Promise<boolean> {
  return hasReviewAdminAccess(actor);
}

export async function canMutateReviewContent(actor: Actor): Promise<boolean> {
  return hasReviewAdminAccess(actor);
}

export async function assertCanChangeStatus(
  actor: Actor,
  assignedReviewerId: string | null,
) {
  if (!(await canChangeStatus(actor, assignedReviewerId))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
}

export async function assertReviewAdmin(actor: Actor) {
  if (!(await hasReviewAdminAccess(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
}
