import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  notifyRecruitmentInterviewScheduled,
  notifyRecruitmentStatusChanged,
} from "@/lib/services/recruitment/notify";
import { findSubmissionById } from "@/lib/services/recruitment/repository";
import { appendRecruitmentEvent } from "./events";
import { RecruitmentReviewError } from "./errors";
import { assertReviewTransition } from "./lifecycle";
import {
  assertNotArchived,
  assertReviewAdmin,
  assertCanChangeStatus,
  canMutateReviewContent,
} from "./permissions";
import {
  scheduleInterviewSchema,
  updateInterviewSchema,
} from "@/lib/validations/recruitment-review";

function parseDate(value: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new RecruitmentReviewError("Invalid date", "VALIDATION");
  }
  return d;
}

export async function scheduleInterview(
  actor: Actor,
  submissionId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  if (!(await canMutateReviewContent(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
  const parsed = scheduleInterviewSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid interview", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const scheduledAt = parseDate(parsed.data.scheduledAt);

    const activeCount = await tx.recruitmentInterview.count({
      where: { submissionId, cancelledAt: null },
    });
    const isFirst = activeCount === 0;

    const interview = await tx.recruitmentInterview.create({
      data: {
        submissionId,
        scheduledAt,
        location: parsed.data.location ?? null,
        notes: parsed.data.notes ?? null,
        createdById: actor.id,
      },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "INTERVIEW_SCHEDULED",
      meta: { interviewId: interview.id, scheduledAt: scheduledAt.toISOString() },
    });

    let autoStatus: { from: "UNDER_REVIEW"; to: "INTERVIEW" } | null = null;

    // First interview while UNDER_REVIEW → auto INTERVIEW (needs status permission)
    if (isFirst && submission.status === "UNDER_REVIEW") {
      await assertCanChangeStatus(actor, submission.assignedReviewerId);
      assertReviewTransition("UNDER_REVIEW", "INTERVIEW");
      await tx.cooperationSubmission.update({
        where: { id: submissionId },
        data: { status: "INTERVIEW" },
      });
      await appendRecruitmentEvent(tx, {
        submissionId,
        actorId: actor.id,
        type: "STATUS_CHANGED",
        meta: {
          from: "UNDER_REVIEW",
          to: "INTERVIEW",
          reason: "first_interview_scheduled",
          interviewId: interview.id,
        },
      });
      autoStatus = { from: "UNDER_REVIEW", to: "INTERVIEW" };
    }

    return {
      submission: await findSubmissionById(tx, submissionId),
      scheduledAt,
      autoStatus,
    };
  });

  if (outcome.submission) {
    notifyRecruitmentInterviewScheduled(
      outcome.submission,
      outcome.scheduledAt,
      actor,
    );
    if (outcome.autoStatus) {
      notifyRecruitmentStatusChanged(
        outcome.submission,
        outcome.autoStatus.from,
        outcome.autoStatus.to,
        actor,
      );
    }
  }

  return outcome.submission;
}

export async function updateInterview(
  actor: Actor,
  submissionId: string,
  interviewId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  if (!(await canMutateReviewContent(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
  const parsed = updateInterviewSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid interview", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const interview = await tx.recruitmentInterview.findFirst({
      where: { id: interviewId, submissionId },
    });
    if (!interview || interview.cancelledAt) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }

    await tx.recruitmentInterview.update({
      where: { id: interviewId },
      data: {
        ...(parsed.data.scheduledAt
          ? { scheduledAt: parseDate(parsed.data.scheduledAt) }
          : {}),
        ...(parsed.data.location !== undefined
          ? { location: parsed.data.location }
          : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "INTERVIEW_UPDATED",
      meta: { interviewId },
    });

    return findSubmissionById(tx, submissionId);
  });
}

export async function cancelInterview(
  actor: Actor,
  submissionId: string,
  interviewId: string,
) {
  await assertReviewAdmin(actor);
  if (!(await canMutateReviewContent(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const interview = await tx.recruitmentInterview.findFirst({
      where: { id: interviewId, submissionId },
    });
    if (!interview || interview.cancelledAt) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }

    await tx.recruitmentInterview.update({
      where: { id: interviewId },
      data: { cancelledAt: new Date() },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "INTERVIEW_CANCELLED",
      meta: { interviewId },
    });

    return findSubmissionById(tx, submissionId);
  });
}
