import type { CooperationSubmissionStatus } from "@prisma/client";

import { REVIEW_STATUS_LABELS_FA } from "@/lib/constants/recruitment-review";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";

type SubmissionNotifyShape = {
  id: string;
  userId: string | null;
  assignedReviewerId: string | null;
};

function submissionHref(submissionId: string) {
  return `/admin/recruitment/${submissionId}`;
}

function submissionVars(
  submissionId: string,
  extra?: Record<string, string>,
) {
  return { submissionId, ...extra };
}

function statusLabel(status: CooperationSubmissionStatus) {
  return REVIEW_STATUS_LABELS_FA[status] ?? status;
}

function formatWhen(date: Date) {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

async function listReviewAdminUserIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: ["SUPER_ADMIN", "CRM_SUPPORT_AGENT"] },
    },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

export function notifyRecruitmentSubmitted(submissionId: string, actor: Actor) {
  void (async () => {
    const adminIds = await listReviewAdminUserIds();
    const recipients = recipientIds(adminIds, actor.id);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "RECRUITMENT_SUBMITTED",
      vars: submissionVars(submissionId),
      entityType: "CooperationSubmission",
      entityId: submissionId,
      href: submissionHref(submissionId),
      actorUserId: actor.id,
    });
  })().catch((err) => console.error("[recruitment.notify.submitted]", err));
}

export function notifyRecruitmentAssigned(
  submission: SubmissionNotifyShape,
  reviewerId: string,
  actor: Actor,
) {
  const recipients = recipientIds([reviewerId], actor.id);
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "RECRUITMENT_ASSIGNED",
    vars: submissionVars(submission.id),
    entityType: "CooperationSubmission",
    entityId: submission.id,
    href: submissionHref(submission.id),
    actorUserId: actor.id,
  });
}

export function notifyRecruitmentStatusChanged(
  submission: SubmissionNotifyShape,
  from: CooperationSubmissionStatus,
  to: CooperationSubmissionStatus,
  actor: Actor,
) {
  const recipients = recipientIds(
    [submission.userId, submission.assignedReviewerId],
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "RECRUITMENT_STATUS_CHANGED",
    vars: submissionVars(submission.id, {
      status: statusLabel(to),
      fromStatus: statusLabel(from),
    }),
    entityType: "CooperationSubmission",
    entityId: submission.id,
    href: submissionHref(submission.id),
    actorUserId: actor.id,
    payload: { from, to },
  });
}

export function notifyRecruitmentInterviewScheduled(
  submission: SubmissionNotifyShape,
  scheduledAt: Date,
  actor: Actor,
) {
  const recipients = recipientIds(
    [submission.userId, submission.assignedReviewerId],
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "RECRUITMENT_INTERVIEW_SCHEDULED",
    vars: submissionVars(submission.id, {
      when: formatWhen(scheduledAt),
    }),
    entityType: "CooperationSubmission",
    entityId: submission.id,
    href: submissionHref(submission.id),
    actorUserId: actor.id,
    payload: { scheduledAt: scheduledAt.toISOString() },
  });
}
