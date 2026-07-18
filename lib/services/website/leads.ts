/**
 * Website Lead management — marketing CRM within Website BC (Sprint 13).
 * Optional ticketId soft-link only; no Ticket FK / ERP redesign.
 */

import type { Prisma, WebsiteLeadSource, WebsiteLeadStatus } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";

import { WebsiteServiceError } from "./errors";
import { assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";

export const websiteLeadStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "WON",
  "LOST",
  "SPAM",
]);

export const websiteLeadSourceSchema = z.enum([
  "CONTACT",
  "CONSULTATION",
  "NEWSLETTER",
  "LANDING_PAGE",
  "CAMPAIGN",
  "MANUAL",
]);

export const websiteLeadCreateSchema = z.object({
  status: websiteLeadStatusSchema.default("NEW"),
  source: websiteLeadSourceSchema,
  name: z.string().trim().max(200).optional().nullable(),
  email: z.string().trim().email().max(200).optional().nullable().or(z.literal("")),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().max(4000).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
  campaignId: z.string().cuid().optional().nullable(),
  pageId: z.string().cuid().optional().nullable(),
  formSubmissionId: z.string().cuid().optional().nullable(),
  ticketId: z.string().cuid().optional().nullable(),
  sessionHash: z.string().trim().max(128).optional().nullable(),
  ipHash: z.string().trim().max(128).optional().nullable(),
});

export const websiteLeadUpdateSchema = z.object({
  id: z.string().cuid(),
  status: websiteLeadStatusSchema.optional(),
  source: websiteLeadSourceSchema.optional(),
  name: z.string().trim().max(200).optional().nullable(),
  email: z.string().trim().email().max(200).optional().nullable().or(z.literal("")),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().max(4000).optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
  campaignId: z.string().cuid().optional().nullable(),
});

export async function createWebsiteLead(
  actor: Actor | null,
  raw: unknown,
  options?: { skipAcl?: boolean },
) {
  if (!options?.skipAcl) {
    if (!actor) throw new WebsiteServiceError("Forbidden", "FORBIDDEN");
    await assertWebsiteCmsAccess(actor);
  }
  const parsed = websiteLeadCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const email =
    data.email && data.email.length > 0 ? data.email.toLowerCase() : null;

  const lead = await prisma.$transaction(async (tx) => {
    const created = await tx.websiteLead.create({
      data: {
        status: data.status,
        source: data.source,
        name: data.name ?? null,
        email,
        phone: data.phone ?? null,
        company: data.company ?? null,
        message: data.message ?? null,
        metadata: (data.metadata ?? null) as Prisma.InputJsonValue,
        campaignId: data.campaignId ?? null,
        pageId: data.pageId ?? null,
        formSubmissionId: data.formSubmissionId ?? null,
        ticketId: data.ticketId ?? null,
        sessionHash: data.sessionHash ?? null,
        ipHash: data.ipHash ?? null,
      },
    });
    if (actor) {
      await appendGapAuditEvent(tx, {
        module: "WEBSITE",
        eventType: "LEAD_CREATED",
        entityType: "WebsiteLead",
        entityId: created.id,
        actorId: actor.id,
        metadata: { source: created.source, status: created.status },
      });
    }
    return created;
  });

  return lead;
}

/** Public intake helper — no CMS ACL (honeypot/rate-limit already applied upstream). */
export async function createWebsiteLeadFromIntake(input: {
  source: WebsiteLeadSource;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  message?: string | null;
  metadata?: Record<string, unknown> | null;
  campaignId?: string | null;
  pageId?: string | null;
  formSubmissionId?: string | null;
  ticketId?: string | null;
  sessionHash?: string | null;
  ipHash?: string | null;
}) {
  return createWebsiteLead(
    null,
    {
      status: "NEW",
      ...input,
      email: input.email ?? "",
    },
    { skipAcl: true },
  );
}

export async function listWebsiteLeads(
  actor: Actor,
  input?: {
    page?: number;
    pageSize?: number;
    status?: WebsiteLeadStatus;
    source?: WebsiteLeadSource;
    campaignId?: string;
    q?: string;
  },
) {
  await assertWebsiteCmsAccess(actor);
  const page = Math.max(1, input?.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, input?.pageSize ?? 20));
  const where: Prisma.WebsiteLeadWhereInput = {
    ...notDeleted,
    ...(input?.status ? { status: input.status } : {}),
    ...(input?.source ? { source: input.source } : {}),
    ...(input?.campaignId ? { campaignId: input.campaignId } : {}),
    ...(input?.q?.trim()
      ? {
          OR: [
            { name: { contains: input.q.trim(), mode: "insensitive" } },
            { email: { contains: input.q.trim(), mode: "insensitive" } },
            { phone: { contains: input.q.trim(), mode: "insensitive" } },
            { company: { contains: input.q.trim(), mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.websiteLead.count({ where }),
    prisma.websiteLead.findMany({
      where,
      include: {
        campaign: { select: { id: true, slug: true, title: true } },
        page: { select: { id: true, slug: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { total, page, pageSize, items };
}

export async function updateWebsiteLead(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteLeadUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const existing = await prisma.websiteLead.findFirst({
    where: { id: data.id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Lead not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.websiteLead.update({
      where: { id: data.id },
      data: {
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.source !== undefined ? { source: data.source } : {}),
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.email !== undefined
          ? {
              email:
                data.email && data.email.length > 0
                  ? data.email.toLowerCase()
                  : null,
            }
          : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.company !== undefined ? { company: data.company } : {}),
        ...(data.message !== undefined ? { message: data.message } : {}),
        ...(data.metadata !== undefined
          ? { metadata: data.metadata as Prisma.InputJsonValue }
          : {}),
        ...(data.campaignId !== undefined
          ? { campaignId: data.campaignId }
          : {}),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "LEAD_UPDATED",
      entityType: "WebsiteLead",
      entityId: updated.id,
      actorId: actor.id,
      metadata: { status: updated.status },
    });
    return updated;
  });
}

export async function getWebsiteLeadFunnel(actor: Actor, days = 30) {
  await assertWebsiteCmsAccess(actor);
  const since = new Date(Date.now() - Math.max(1, days) * 24 * 60 * 60 * 1000);
  const rows = await prisma.websiteLead.groupBy({
    by: ["status"],
    where: { deletedAt: null, createdAt: { gte: since } },
    _count: { _all: true },
  });
  const byStatus = Object.fromEntries(
    rows.map((row) => [row.status, row._count._all]),
  ) as Record<string, number>;
  return { days, since: since.toISOString(), byStatus };
}
