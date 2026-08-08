/**
 * Public website → ERP intake.
 * Creates WebsiteFormSubmission, then Ticket via existing ticket services.
 * Never duplicates ticket/recruitment business rules.
 */

import { TicketSource, type Prisma, type TicketPriority } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { createTicketInTransaction } from "@/lib/services/tickets/tickets";
import { notifyTicketCreated } from "@/lib/services/tickets/notify";
import { appendAuditEvent } from "@/lib/services/audit/events";

import { recordWebsiteAnalyticsEvent } from "./analytics";
import { createWebsiteLeadFromIntake } from "./leads";
import { extractUtmMetadata, resolveCampaignByUtm } from "./campaigns";
import { WebsiteServiceError } from "./errors";
import {
  assertFormRateLimit,
  assertHoneypotEmpty,
} from "./public-security";
import { findActiveFormBySlug } from "./repository";

const contactPayloadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(40),
  department: z.enum([
    "general",
    "legal",
    "engineering",
    "projects",
    "hr",
    "other",
  ]),
  message: z.string().trim().min(10).max(4000),
  attachmentMediaIds: z.array(z.string().cuid()).max(3).optional(),
  website_hp: z.string().optional(),
});

const consultationPayloadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(40),
  service: z.string().trim().min(2).max(120),
  projectType: z.string().trim().min(2).max(120),
  budgetRange: z.string().trim().min(1).max(80),
  preferredCallback: z.string().trim().min(1).max(120),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
  website_hp: z.string().optional(),
});

export const publicFormSubmitSchema = z.object({
  formSlug: z.string().trim().min(1).max(120),
  locale: z.string().trim().min(2).max(10).default("fa"),
  payload: z.record(z.string(), z.unknown()),
});

function mapDepartmentSlug(
  department: string,
): "general" | "legal" {
  return department === "legal" ? "legal" : "general";
}

async function resolveIntakeActor(): Promise<Actor> {
  const configured = process.env.WEBSITE_INTAKE_USER_ID?.trim();
  if (configured) {
    const user = await prisma.user.findFirst({
      where: { id: configured, isActive: true },
      select: { id: true, role: true },
    });
    if (user) return { id: user.id, role: user.role };
  }

  const fallback = await prisma.user.findFirst({
    where: {
      isActive: true,
      role: { in: ["SUPER_ADMIN", "CRM_SUPPORT_AGENT"] },
    },
    orderBy: { createdAt: "asc" },
    select: { id: true, role: true },
  });
  if (!fallback) {
    throw new WebsiteServiceError(
      "Intake actor unavailable",
      "INVALID_STATE",
    );
  }
  return { id: fallback.id, role: fallback.role };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Submit a CMS public form. CONTACT / INQUIRY create ERP Tickets via createTicketInTransaction.
 */
export async function submitPublicWebsiteForm(input: {
  formSlug: string;
  locale?: string;
  payload: Record<string, unknown>;
  ipHash: string;
  userAgent?: string | null;
  sessionHash?: string | null;
}) {
  assertHoneypotEmpty(input.payload.website_hp);
  await assertFormRateLimit(input.ipHash);

  const form = await findActiveFormBySlug(prisma, input.formSlug);
  if (!form || !form.isActive) {
    throw new WebsiteServiceError("Form not found or inactive", "NOT_FOUND");
  }

  let ticketSubject = "";
  let ticketBody = "";
  let departmentSlug: "general" | "legal" = "general";
  let cleanedPayload: Record<string, unknown> = { ...input.payload };
  delete cleanedPayload.website_hp;

  if (form.kind === "CONTACT" || form.slug === "contact") {
    const parsed = contactPayloadSchema.safeParse(input.payload);
    if (!parsed.success) {
      throw new WebsiteServiceError("Invalid input", "VALIDATION");
    }
    assertHoneypotEmpty(parsed.data.website_hp);
    const data = parsed.data;
    departmentSlug = mapDepartmentSlug(data.department);
    ticketSubject = `تماس وب‌سایت — ${data.name} (${data.department})`;
    ticketBody = [
      `نام: ${data.name}`,
      `تلفن: ${data.phone}`,
      data.email ? `ایمیل: ${data.email}` : null,
      `واحد: ${data.department}`,
      "",
      data.message,
      data.attachmentMediaIds?.length
        ? `\nپیوست‌ها (WebsiteMedia): ${data.attachmentMediaIds.join(", ")}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");
    cleanedPayload = {
      name: data.name,
      email: data.email || null,
      phone: data.phone,
      department: data.department,
      message: data.message,
      attachmentMediaIds: data.attachmentMediaIds ?? [],
    };
  } else if (form.kind === "INQUIRY" || form.slug === "consultation") {
    const parsed = consultationPayloadSchema.safeParse(input.payload);
    if (!parsed.success) {
      throw new WebsiteServiceError("Invalid input", "VALIDATION");
    }
    assertHoneypotEmpty(parsed.data.website_hp);
    const data = parsed.data;
    ticketSubject = `مشاوره مهندسی — ${data.name} / ${data.service}`;
    ticketBody = [
      `نام: ${data.name}`,
      `تلفن: ${data.phone}`,
      data.email ? `ایمیل: ${data.email}` : null,
      `خدمت: ${data.service}`,
      `نوع پروژه: ${data.projectType}`,
      `بودجه: ${data.budgetRange}`,
      `زمان تماس ترجیحی: ${data.preferredCallback}`,
      data.message ? `\n${data.message}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    cleanedPayload = {
      name: data.name,
      email: data.email || null,
      phone: data.phone,
      service: data.service,
      projectType: data.projectType,
      budgetRange: data.budgetRange,
      preferredCallback: data.preferredCallback,
      message: data.message || null,
    };
  } else if (form.kind === "CUSTOM") {
    const { parseFormFields, validateSubmissionAgainstFields } = await import(
      "./forms/builder"
    );
    const fields = parseFormFields(form.fields);
    const validationError = validateSubmissionAgainstFields(
      fields,
      cleanedPayload,
    );
    if (validationError) {
      throw new WebsiteServiceError(validationError, "VALIDATION");
    }
    ticketSubject = `فرم وب‌سایت — ${form.title}`;
    ticketBody = Object.entries(cleanedPayload)
      .map(([key, value]) => `${key}: ${asString(value) || JSON.stringify(value)}`)
      .join("\n");
  }

  const shouldCreateTicket =
    (form.kind === "CONTACT" ||
      form.kind === "INQUIRY" ||
      (form.kind === "CUSTOM" && form.createTicket)) &&
    Boolean(ticketSubject && ticketBody);

  const actor = shouldCreateTicket ? await resolveIntakeActor() : null;

  const utm = extractUtmMetadata(input.payload);
  const campaign = await resolveCampaignByUtm({
    utmCampaign: utm.utm_campaign,
    utmSource: utm.utm_source,
  });

  const result = await prisma.$transaction(async (tx) => {
    const submission = await tx.websiteFormSubmission.create({
      data: {
        formId: form.id,
        payload: cleanedPayload as Prisma.InputJsonValue,
        locale: input.locale ?? "fa",
        ipHash: input.ipHash,
        userAgent: input.userAgent ?? null,
        status: "NEW",
      },
    });

    let ticketId: string | null = null;
    let ticketNotify: {
      id: string;
      subject: string;
      body: string;
      priority: TicketPriority;
      createdById: string;
      assignedToId: string | null;
      departmentId: string;
      department?: { nameFa?: string | null } | null;
      createdBy?: { name: string | null } | null;
    } | null = null;

    if (shouldCreateTicket && actor && ticketSubject && ticketBody) {
      const ticket = await createTicketInTransaction(tx, actor, {
        subject: ticketSubject,
        body: ticketBody,
        departmentSlug,
        source: TicketSource.SUPPORT,
      });
      if (ticket) {
        ticketId = ticket.id;
        ticketNotify = {
          id: ticket.id,
          subject: ticket.subject,
          body: ticket.body,
          priority: ticket.priority,
          createdById: ticket.createdById,
          assignedToId: ticket.assignedToId,
          departmentId: ticket.departmentId,
          department: ticket.department
            ? { nameFa: ticket.department.nameFa }
            : null,
          createdBy: ticket.createdBy
            ? { name: ticket.createdBy.name }
            : null,
        };
        await tx.websiteFormSubmission.update({
          where: { id: submission.id },
          data: { ticketId },
        });
      }
    }

    await appendAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_SUBMISSION_CREATED",
      entityType: "WebsiteFormSubmission",
      entityId: submission.id,
      actorId: null,
      actorName: "بازدیدکننده",
      occurredAt: new Date(),
      sensitivity: "INTERNAL",
      metadata: {
        formId: form.id,
        formSlug: form.slug,
        kind: form.kind,
        ticketId,
      },
    });

    return { submissionId: submission.id, ticketId, actor, ticketNotify };
  });

  // Lead creation outside ticket transaction (Website isolation; soft ticket link).
  try {
    const leadSource =
      form.slug === "consultation" || form.kind === "INQUIRY"
        ? ("CONSULTATION" as const)
        : form.kind === "CONTACT" || form.slug === "contact"
          ? ("CONTACT" as const)
          : campaign
            ? ("CAMPAIGN" as const)
            : ("LANDING_PAGE" as const);

    await createWebsiteLeadFromIntake({
      source: leadSource,
      name: asString(cleanedPayload.name) || null,
      email: asString(cleanedPayload.email) || null,
      phone: asString(cleanedPayload.phone) || null,
      company: asString(cleanedPayload.company) || null,
      message:
        asString(cleanedPayload.message) ||
        asString(cleanedPayload.service) ||
        null,
      metadata: {
        formSlug: form.slug,
        formKind: form.kind,
        ...utm,
        webhookUrl: form.webhookUrl ? "configured" : null,
      },
      campaignId: campaign?.id ?? null,
      formSubmissionId: result.submissionId,
      ticketId: result.ticketId,
      sessionHash: input.sessionHash ?? null,
      ipHash: input.ipHash,
    });
  } catch {
    // Lead write must not fail public form UX.
  }

  if (result.ticketNotify && result.actor) {
    notifyTicketCreated(result.ticketNotify, result.actor);
  }

  try {
    await recordWebsiteAnalyticsEvent({
      eventType: "form_submit",
      path: `/forms/${form.slug}`,
      label: form.slug,
      metadata: {
        kind: form.kind,
        ticketCreated: Boolean(result.ticketId),
        campaignId: campaign?.id ?? null,
        ...utm,
      },
      sessionHash: input.sessionHash ?? null,
      ipHash: input.ipHash,
    });
  } catch {
    // Analytics must not fail the intake path.
  }

  return {
    submissionId: result.submissionId,
    ticketCreated: Boolean(result.ticketId),
    thankYouPath: form.thankYouPath ?? null,
  };
}
