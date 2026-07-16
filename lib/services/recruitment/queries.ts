import type { Prisma, Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import { findSubmissionById } from "@/lib/services/recruitment/repository";
import {
  adminRecruitmentFilterSchema,
  type AdminRecruitmentFilters,
} from "@/lib/validations/recruitment";

function assertAdmin(actor: Actor) {
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "CRM_SUPPORT_AGENT") {
    throw new RecruitmentServiceError("Forbidden", "FORBIDDEN");
  }
}

export function buildRecruitmentWhere(
  filters: AdminRecruitmentFilters,
): Prisma.CooperationSubmissionWhereInput {
  const where: Prisma.CooperationSubmissionWhereInput = {};

  // Admin list: exclude drafts by default unless status filter asks for drafts
  if (filters.status) {
    where.status = filters.status;
  } else {
    where.status = { not: "DRAFT" };
  }

  if (filters.discipline) where.discipline = filters.discipline;
  if (filters.district) where.tehranDistrict = filters.district;

  if (filters.specialty) {
    where.specialties = { some: { specialty: filters.specialty } };
  }
  if (filters.software) {
    where.softwareSkills = {
      some: {
        software: filters.software,
        ...(filters.proficiency ? { proficiency: filters.proficiency } : {}),
      },
    };
  } else if (filters.proficiency) {
    where.softwareSkills = { some: { proficiency: filters.proficiency } };
  }

  if (filters.hasTicket === true) {
    where.tickets = { some: {} };
  } else if (filters.hasTicket === false) {
    where.tickets = { none: {} };
  }

  if (filters.ticketStatus) {
    where.tickets = {
      ...(typeof where.tickets === "object" && where.tickets !== null
        ? where.tickets
        : {}),
      some: {
        ...((where.tickets as { some?: object } | undefined)?.some ?? {}),
        status: filters.ticketStatus,
      },
    };
  }

  if (filters.createdFrom || filters.createdTo) {
    where.createdAt = {};
    if (filters.createdFrom) {
      const from = new Date(filters.createdFrom);
      if (!Number.isNaN(from.getTime())) {
        where.createdAt.gte = from;
      }
    }
    if (filters.createdTo) {
      const to = new Date(filters.createdTo);
      if (!Number.isNaN(to.getTime())) {
        // include full end day when date-only
        if (/^\d{4}-\d{2}-\d{2}$/.test(filters.createdTo)) {
          to.setHours(23, 59, 59, 999);
        }
        where.createdAt.lte = to;
      }
    }
  }

  if (filters.q) {
    where.OR = [
      { fullName: { contains: filters.q, mode: "insensitive" } },
      { mobile: { contains: filters.q } },
      { email: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function listSubmissions(
  actor: Actor,
  rawFilters: unknown,
) {
  assertAdmin(actor);
  const parsed = adminRecruitmentFilterSchema.safeParse(rawFilters ?? {});
  if (!parsed.success) {
    throw new RecruitmentServiceError("Invalid filters", "VALIDATION");
  }

  const filters = parsed.data;
  const where = buildRecruitmentWhere(filters);
  const take = filters.take ?? 50;
  const skip = filters.skip ?? 0;

  const [items, total] = await Promise.all([
    prisma.cooperationSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        specialties: true,
        softwareSkills: true,
        cooperationTypes: true,
        files: { select: { id: true, type: true, fileName: true, sizeBytes: true } },
        tickets: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, status: true, subject: true, createdAt: true },
        },
      },
    }),
    prisma.cooperationSubmission.count({ where }),
  ]);

  return { items, total, skip, take };
}

export async function getSubmissionAdmin(actor: Actor, id: string) {
  assertAdmin(actor);
  const submission = await findSubmissionById(prisma, id);
  if (!submission) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  return submission;
}

export function canAccessAdminRecruitment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}
