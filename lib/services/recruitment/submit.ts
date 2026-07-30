import { TicketSource } from "@prisma/client";

import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { DISCIPLINE_LABELS_FA } from "@/lib/constants/recruitment";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import { notifyRecruitmentSubmitted } from "@/lib/services/recruitment/notify";
import {
  findSubmissionById,
  findTicketBySubmissionId,
  markSubmitted,
} from "@/lib/services/recruitment/repository";
import { notifyTicketCreated } from "@/lib/services/tickets/notify";
import { createTicketInTransaction } from "@/lib/services/tickets/tickets";
import { submitDraftSchema } from "@/lib/validations/recruitment";
import { normalizeLicenseMatrix } from "@/lib/recruitment/license-entries";

function assertOwner(actor: Actor, userId: string | null) {
  if (!userId || userId !== actor.id) {
    throw new RecruitmentServiceError("Forbidden", "FORBIDDEN");
  }
}

/**
 * Finalize draft → SUBMITTED and ensure exactly one related ticket.
 */
export async function submitDraft(actor: Actor, submissionId: string) {
  const result = await prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentServiceError("Not found", "NOT_FOUND");
    }
    assertOwner(actor, submission.userId);

    if (submission.status !== "DRAFT") {
      // Idempotent re-submit: return existing ticket if any
      const existingTicket = await findTicketBySubmissionId(tx, submissionId);
      if (existingTicket) {
        const fresh = await findSubmissionById(tx, submissionId);
        return {
          submission: fresh!,
          ticket: existingTicket,
          notifySubmitted: false,
          notifyTicketCreated: false,
        };
      }
      throw new RecruitmentServiceError("Submission is immutable", "IMMUTABLE");
    }

    const payload = {
      discipline: submission.discipline,
      fullName: submission.fullName,
      mobile: submission.mobile,
      email: submission.email,
      cityArea: submission.cityArea,
      tehranDistrict: submission.tehranDistrict,
      officeDistance: submission.officeDistance,
      yearsExperience: submission.yearsExperience,
      licenseEntries: normalizeLicenseMatrix(submission.licenses),
      proposedRateToman: submission.proposedRateToman,
      portfolioUrl: submission.portfolioUrl,
      notes: submission.notes,
      cooperationTypes: submission.cooperationTypes.map((r) => r.type),
      specialties: submission.specialties.map((r) => r.specialty),
      softwareSkills: submission.softwareSkills.map((r) => ({
        software: r.software,
        proficiency: r.proficiency,
      })),
    };

    const parsed = submitDraftSchema.safeParse(payload);
    if (!parsed.success) {
      throw new RecruitmentServiceError("Invalid submission", "VALIDATION");
    }

    const existingTicket = await findTicketBySubmissionId(tx, submissionId);
    const finalized = await markSubmitted(tx, submissionId);

    if (existingTicket) {
      return {
        submission: finalized,
        ticket: existingTicket,
        notifySubmitted: true,
        notifyTicketCreated: false,
      };
    }

    const subject = `پیگیری همکاری — ${parsed.data.fullName} (${DISCIPLINE_LABELS_FA[parsed.data.discipline]})`;
    const body = [
      "تیکت ایجادشده از فرم همکاری.",
      `نام: ${parsed.data.fullName}`,
      `موبایل: ${parsed.data.mobile}`,
      `رشته: ${DISCIPLINE_LABELS_FA[parsed.data.discipline]}`,
      parsed.data.email ? `ایمیل: ${parsed.data.email}` : null,
      parsed.data.notes ? `توضیحات متقاضی: ${parsed.data.notes}` : null,
      `شناسه درخواست: ${submissionId}`,
    ]
      .filter(Boolean)
      .join("\n");

    const ticket = await createTicketInTransaction(tx, actor, {
      subject,
      body,
      source: TicketSource.RECRUITMENT,
      departmentSlug: DEPARTMENT_SLUGS.GENERAL,
      cooperationSubmissionId: submissionId,
    });

    return {
      submission: finalized,
      ticket,
      notifySubmitted: true,
      notifyTicketCreated: true,
    };
  });

  if (result.notifySubmitted) {
    notifyRecruitmentSubmitted(submissionId, actor);
  }
  if (result.notifyTicketCreated && result.ticket) {
    notifyTicketCreated(result.ticket, actor);
  }

  return { submission: result.submission, ticket: result.ticket };
}
