import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { notifyRecruitmentAssigned } from "@/lib/services/recruitment/notify";
import { findSubmissionById } from "@/lib/services/recruitment/repository";
import { appendRecruitmentEvent } from "./events";
import { RecruitmentReviewError } from "./errors";
import {
  assertNotArchived,
  assertReviewAdmin,
  canAssignReviewer,
} from "./permissions";
import { assignReviewerSchema } from "@/lib/validations/recruitment-review";

export async function assignReviewer(
  actor: Actor,
  submissionId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  if (!(await canAssignReviewer(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }

  const parsed = assignReviewerSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid reviewer", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const previousReviewerId = submission.assignedReviewerId;
    const newReviewerId = parsed.data.assignedReviewerId;

    if (newReviewerId) {
      const reviewer = await tx.user.findUnique({
        where: { id: newReviewerId },
        select: { id: true, role: true, isActive: true },
      });
      if (
        !reviewer ||
        !reviewer.isActive ||
        (reviewer.role !== "SUPER_ADMIN" &&
          reviewer.role !== "CRM_SUPPORT_AGENT")
      ) {
        throw new RecruitmentReviewError("Invalid reviewer", "VALIDATION");
      }
    }

    if (previousReviewerId === newReviewerId) {
      return {
        submission,
        notifyAssigned: false as const,
        reviewerId: null as string | null,
      };
    }

    await tx.cooperationSubmission.update({
      where: { id: submissionId },
      data: { assignedReviewerId: newReviewerId },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "REVIEWER_ASSIGNED",
      meta: {
        previousReviewerId,
        newReviewerId,
      },
    });

    return {
      submission: await findSubmissionById(tx, submissionId),
      notifyAssigned: Boolean(newReviewerId),
      reviewerId: newReviewerId,
    };
  });

  if (outcome.notifyAssigned && outcome.reviewerId && outcome.submission) {
    notifyRecruitmentAssigned(outcome.submission, outcome.reviewerId, actor);
  }

  return outcome.submission;
}

export async function listEligibleReviewers() {
  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { in: ["SUPER_ADMIN", "CRM_SUPPORT_AGENT"] },
    },
    select: { id: true, name: true, mobile: true, role: true },
    orderBy: { name: "asc" },
  });
}
