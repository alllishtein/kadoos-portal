import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { notifyRecruitmentStatusChanged } from "@/lib/services/recruitment/notify";
import { findSubmissionById } from "@/lib/services/recruitment/repository";
import { findTicketBySubmissionId } from "@/lib/services/recruitment/repository";
import { appendRecruitmentEvent } from "./events";
import { RecruitmentReviewError } from "./errors";
import { assertReviewTransition } from "./lifecycle";
import { onboardApplicantOnApprove } from "./onboard-on-approve";
import {
  assertCanChangeStatus,
  assertNotArchived,
  assertReviewAdmin,
} from "./permissions";
import { changeStatusSchema } from "@/lib/validations/recruitment-review";

export async function changeSubmissionStatus(
  actor: Actor,
  submissionId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  const parsed = changeStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid status", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);
    await assertCanChangeStatus(actor, submission.assignedReviewerId);

    const from = submission.status;
    const to = parsed.data.status;
    assertReviewTransition(from, to);

    const ticket = await findTicketBySubmissionId(tx, submissionId);

    await tx.cooperationSubmission.update({
      where: { id: submissionId },
      data: { status: to },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "STATUS_CHANGED",
      meta: {
        from,
        to,
        ...(ticket ? { ticketId: ticket.id } : {}),
      },
    });

    if (to === "APPROVED") {
      await onboardApplicantOnApprove(tx, actor, {
        id: submission.id,
        userId: submission.userId,
        mobile: submission.mobile,
        fullName: submission.fullName,
        email: submission.email,
      });
    }

    return {
      submission: await findSubmissionById(tx, submissionId),
      from,
      to,
    };
  });

  if (outcome.submission && outcome.from !== outcome.to) {
    notifyRecruitmentStatusChanged(
      outcome.submission,
      outcome.from,
      outcome.to,
      actor,
    );
  }

  return outcome.submission;
}
