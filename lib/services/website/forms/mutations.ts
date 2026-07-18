import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendAuditEvent } from "@/lib/services/audit/events";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websiteFormSubmissionCreateSchema,
  websiteFormSubmissionUpdateSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import { assertWebsiteCmsAccess } from "../permissions";
import { findActiveFormById, findActiveFormBySlug, notDeleted } from "../repository";

export async function listWebsiteFormSubmissions(
  actor: Actor,
  input: {
    formId?: string;
    page?: number;
    pageSize?: number;
    status?: "NEW" | "READ" | "ARCHIVED";
  },
) {
  await assertWebsiteCmsAccess(actor);
  const page = Math.max(1, input.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, input.pageSize ?? 20));
  const where: Prisma.WebsiteFormSubmissionWhereInput = {
    ...notDeleted,
    ...(input.formId ? { formId: input.formId } : {}),
    ...(input.status ? { status: input.status } : {}),
  };

  const [total, items] = await Promise.all([
    prisma.websiteFormSubmission.count({ where }),
    prisma.websiteFormSubmission.findMany({
      where,
      include: { form: { select: { id: true, slug: true, title: true, kind: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, page, pageSize, items };
}

/**
 * Public intake path — no CMS ACL (anonymous visitors).
 * Validates form is active; does not emit ERP notifications.
 */
export async function createWebsiteFormSubmission(raw: unknown) {
  const parsed = websiteFormSubmissionCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const form = data.formId
    ? await findActiveFormById(prisma, data.formId)
    : data.formSlug
      ? await findActiveFormBySlug(prisma, data.formSlug)
      : null;

  if (!form || !form.isActive) {
    throw new WebsiteServiceError("Form not found or inactive", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await tx.websiteFormSubmission.create({
      data: {
        formId: form.id,
        payload: data.payload as Prisma.InputJsonValue,
        locale: data.locale,
        ipHash: data.ipHash ?? null,
        userAgent: data.userAgent ?? null,
        status: "NEW",
      },
    });

    await appendAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_SUBMISSION_CREATED",
      entityType: "WebsiteFormSubmission",
      entityId: submission.id,
      actorId: null,
      actorName: "بازدیدکننده",
      occurredAt: new Date(),
      sensitivity: "INTERNAL",
      metadata: { formId: form.id, formSlug: form.slug },
    });

    return submission;
  });
}

export async function updateWebsiteFormSubmission(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteFormSubmissionUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const existing = await prisma.websiteFormSubmission.findFirst({
    where: { id: data.id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Submission not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await tx.websiteFormSubmission.update({
      where: { id: data.id },
      data: {
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
    });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_SUBMISSION_UPDATED",
      entityType: "WebsiteFormSubmission",
      entityId: submission.id,
      actorId: actor.id,
      metadata: { status: submission.status },
    });

    return submission;
  });
}

export async function softDeleteWebsiteFormSubmission(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websiteFormSubmission.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Submission not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteFormSubmission.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_SUBMISSION_DELETED",
      entityType: "WebsiteFormSubmission",
      entityId: id,
      actorId: actor.id,
    });
    return { id };
  });
}
