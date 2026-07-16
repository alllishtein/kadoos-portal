import { Discipline, TicketSource } from "@prisma/client";

import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { DISCIPLINE_LABELS_FA } from "@/lib/constants/recruitment";
import { prisma } from "@/lib/db/prisma";
import { type Actor } from "@/lib/services/crm/visibility";
import { findTicketBySubmissionId } from "@/lib/services/recruitment/repository";
import { TicketServiceError } from "@/lib/services/tickets/errors";
import { notifyTicketCreated } from "@/lib/services/tickets/notify";
import { findCooperationSubmissionById } from "@/lib/services/tickets/repository";
import { createTicketInTransaction } from "@/lib/services/tickets/tickets";

function disciplineLabel(discipline: Discipline): string {
  return DISCIPLINE_LABELS_FA[discipline] ?? discipline;
}

/**
 * Open a CRM ticket from a recruitment submission (admin).
 * Idempotent: returns existing ticket if one is already linked.
 */
export async function openTicketFromSubmission(
  actor: Actor,
  submissionId: string,
  options?: {
    departmentSlug?: "general" | "legal";
    companyId?: string | null;
  },
) {
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "CRM_SUPPORT_AGENT") {
    throw new TicketServiceError(
      "Cannot open tickets from recruitment",
      "FORBIDDEN",
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const existing = await findTicketBySubmissionId(tx, submissionId);
    if (existing) {
      return { ticket: existing, isNew: false as const };
    }

    const submission = await findCooperationSubmissionById(tx, submissionId);
    if (!submission) {
      throw new TicketServiceError("Submission not found", "NOT_FOUND");
    }

    const subject = `پیگیری همکاری — ${submission.fullName} (${disciplineLabel(submission.discipline)})`;
    const body = [
      "تیکت ایجادشده از فرم همکاری.",
      `نام: ${submission.fullName}`,
      `موبایل: ${submission.mobile}`,
      `رشته: ${disciplineLabel(submission.discipline)}`,
      submission.email ? `ایمیل: ${submission.email}` : null,
      submission.notes ? `توضیحات متقاضی: ${submission.notes}` : null,
      `شناسه درخواست: ${submission.id}`,
    ]
      .filter(Boolean)
      .join("\n");

    const ticket = await createTicketInTransaction(tx, actor, {
      subject,
      body,
      source: TicketSource.RECRUITMENT,
      departmentSlug: options?.departmentSlug ?? DEPARTMENT_SLUGS.GENERAL,
      companyId: options?.companyId ?? null,
      cooperationSubmissionId: submission.id,
    });

    return { ticket, isNew: true as const };
  });

  if (result.isNew && result.ticket) {
    notifyTicketCreated(result.ticket, actor);
  }

  return result.ticket;
}
