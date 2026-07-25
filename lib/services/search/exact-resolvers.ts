import { z } from "zod";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  ticketWhereForRole,
  type Actor,
} from "@/lib/services/crm/visibility";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";
import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import {
  AUDIT_MODULE_LABELS_FA,
  buildAuditHref,
} from "@/lib/services/audit/dto";
import {
  canBypassProjectAssignment,
  listAssignedProjectIds,
} from "@/lib/services/operations/permissions";
import type { LicenseSnapshot } from "@/lib/services/licensing";
import {
  canSearchAudit,
  canSearchCompanies,
  canSearchFinance,
  canSearchMissions,
  canSearchPayroll,
  canSearchProjects,
  canSearchRecruitment,
  canSearchSiteVisits,
  canSearchTickets,
  canSearchType,
  canSearchUsers,
} from "./permissions";
import {
  snippet,
  type SearchEntityType,
  type SearchHit,
} from "./dto";

const cuidSchema = z.string().cuid();

function isCuid(value: string): boolean {
  return cuidSchema.safeParse(value).success;
}

function normalizeGeneratedNumber(value: string, prefix: "TRX" | "PAY"): string {
  const trimmed = value.trim();
  const match = new RegExp(`^${prefix}-(\\d+)$`, "i").exec(trimmed);
  if (!match) return trimmed.toUpperCase();
  return `${prefix}-${match[1]}`;
}

function wantsType(
  types: SearchEntityType[] | undefined,
  type: SearchEntityType,
): boolean {
  return !types || types.includes(type);
}

function hitKey(hit: SearchHit): string {
  return `${hit.type}:${hit.id}`;
}

async function resolveExactTransaction(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchFinance(actor.role)) return [];
  const number = /^trx-/i.test(q) ? normalizeGeneratedNumber(q, "TRX") : null;
  const or: Prisma.TransactionWhereInput[] = [];
  if (number) or.push({ transactionNumber: number });
  if (isCuid(q)) or.push({ id: q });
  if (or.length === 0) return [];

  const row = await prisma.transaction.findFirst({
    where: {
      voidedAt: null,
      OR: or,
    },
    select: {
      id: true,
      transactionNumber: true,
      description: true,
      companyLabel: true,
      type: true,
      amount: true,
      company: { select: { name: true } },
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "TRANSACTION",
      title: row.transactionNumber,
      subtitle: `${row.type} · ${row.amount.toString()}`,
      description: snippet(
        row.description ?? row.company?.name ?? row.companyLabel,
      ),
      href: `/admin/financial/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactPayrollRun(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchPayroll(actor.role)) return [];
  const number = /^pay-/i.test(q) ? normalizeGeneratedNumber(q, "PAY") : null;
  const or: Prisma.PayrollRunWhereInput[] = [];
  if (number) or.push({ runNumber: number });
  if (isCuid(q)) or.push({ id: q });
  if (or.length === 0) return [];

  const row = await prisma.payrollRun.findFirst({
    where: { OR: or },
    select: {
      id: true,
      runNumber: true,
      status: true,
      notes: true,
      period: { select: { label: true } },
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "PAYROLL_RUN",
      title: row.runNumber,
      subtitle: `${PAYROLL_RUN_STATUS_LABELS_FA[row.status]} · ${row.period.label}`,
      description: snippet(row.notes),
      href: `/admin/payroll/runs/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactEmployee(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchPayroll(actor.role)) return [];
  const or: Prisma.EmployeeProfileWhereInput[] = [
    { employeeNumber: { equals: q, mode: "insensitive" } },
  ];
  if (isCuid(q)) or.push({ id: q });

  const row = await prisma.employeeProfile.findFirst({
    where: { OR: or },
    select: {
      id: true,
      employeeNumber: true,
      isPayrollActive: true,
      user: { select: { name: true, mobile: true } },
      department: { select: { nameFa: true } },
    },
  });
  if (!row) return [];
  const title = row.user.name?.trim() || row.employeeNumber;
  return [
    {
      id: row.id,
      type: "EMPLOYEE",
      title,
      subtitle: [
        row.employeeNumber,
        row.department?.nameFa,
        row.isPayrollActive ? null : "غیرفعال",
      ]
        .filter(Boolean)
        .join(" · "),
      description: snippet(row.user.mobile),
      href: `/admin/payroll/employees/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactProject(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchProjects(actor.role)) return [];
  const or: Prisma.ProjectWhereInput[] = [
    { code: { equals: q, mode: "insensitive" } },
  ];
  if (isCuid(q)) or.push({ id: q });

  const rows = await prisma.project.findMany({
    where: { OR: or },
    select: {
      id: true,
      name: true,
      code: true,
      caseNumber: true,
      zone: true,
      isActive: true,
      company: { select: { name: true } },
    },
    take: 5,
  });
  return rows.map((row) => ({
    id: row.id,
    type: "PROJECT" as const,
    title: row.name,
    subtitle: [row.code, row.company?.name, row.isActive ? null : "غیرفعال"]
      .filter(Boolean)
      .join(" · "),
    description: snippet(
      [row.caseNumber, row.zone].filter(Boolean).join(" · ") || null,
    ),
    href: `/admin/organizations/projects/${row.id}`,
    score: 1,
  }));
}

async function resolveExactCompany(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchCompanies(actor.role) || !isCuid(q)) return [];
  const row = await prisma.company.findUnique({
    where: { id: q },
    select: {
      id: true,
      name: true,
      nameEn: true,
      kind: true,
      isActive: true,
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "COMPANY",
      title: row.name,
      subtitle: `${row.kind}${row.isActive ? "" : " · غیرفعال"}`,
      description: snippet(row.nameEn),
      href: `/admin/organizations/companies/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactUser(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchUsers(actor.role) || !isCuid(q)) return [];
  const row = await prisma.user.findUnique({
    where: { id: q },
    select: {
      id: true,
      name: true,
      mobile: true,
      email: true,
      role: true,
      isActive: true,
    },
  });
  if (!row) return [];
  const title = row.name?.trim() || row.mobile || row.id;
  return [
    {
      id: row.id,
      type: "USER",
      title,
      subtitle: `${row.role}${row.isActive ? "" : " · غیرفعال"}`,
      description: snippet(row.email ?? row.mobile),
      href: `/admin/users/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactTicket(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchTickets(actor.role) || !isCuid(q)) return [];
  const visibility = await ticketWhereForRole(actor);
  const row = await prisma.ticket.findFirst({
    where: {
      AND: [visibility, { id: q }],
    },
    select: {
      id: true,
      subject: true,
      status: true,
      createdBy: { select: { name: true } },
      department: { select: { nameFa: true } },
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "TICKET",
      title: row.subject,
      subtitle: `${TICKET_STATUS_LABELS_FA[row.status]} · ${row.department.nameFa}`,
      description: snippet(
        [row.createdBy.name, row.id.slice(0, 8)].filter(Boolean).join(" · "),
      ),
      href: `/tickets/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactRecruitment(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchRecruitment(actor.role) || !isCuid(q)) return [];
  const row = await prisma.cooperationSubmission.findFirst({
    where: {
      id: q,
      status: { not: "DRAFT" },
    },
    select: {
      id: true,
      fullName: true,
      mobile: true,
      email: true,
      status: true,
      discipline: true,
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "RECRUITMENT",
      title: row.fullName,
      subtitle: `${row.discipline} · ${row.status}`,
      description: snippet(row.email ?? row.mobile),
      href: `/admin/recruitment/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactMission(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchMissions(actor.role) || !isCuid(q)) return [];
  const row = await prisma.fieldMission.findUnique({
    where: { id: q },
    select: {
      id: true,
      notes: true,
      agency: true,
      status: true,
      companyLabel: true,
      company: { select: { name: true } },
    },
  });
  if (!row) return [];
  const companyName = row.company?.name ?? row.companyLabel ?? null;
  const title =
    snippet(row.notes, 80) ??
    companyName ??
    `مأموریت ${MISSION_AGENCY_LABELS_FA[row.agency]}`;
  return [
    {
      id: row.id,
      type: "MISSION",
      title,
      subtitle: `${MISSION_AGENCY_LABELS_FA[row.agency]} · ${FIELD_MISSION_STATUS_LABELS_FA[row.status]}`,
      description: snippet(companyName),
      href: `/admin/missions/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactSiteVisit(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchSiteVisits(actor.role) || !isCuid(q)) return [];

  let scopeProjectIds: string[] | null = null;
  if (!canBypassProjectAssignment(actor.role)) {
    scopeProjectIds = await listAssignedProjectIds(prisma, actor.id);
    if (scopeProjectIds.length === 0) return [];
  }

  const where: Prisma.SiteVisitWhereInput = {
    id: q,
    ...(scopeProjectIds ? { projectId: { in: scopeProjectIds } } : {}),
  };

  const row = await prisma.siteVisit.findFirst({
    where,
    select: {
      id: true,
      summary: true,
      status: true,
      discipline: true,
      project: { select: { name: true, code: true } },
    },
  });
  if (!row) return [];
  const title =
    snippet(row.summary, 80) ??
    `${row.project.name} · ${VISIT_DISCIPLINE_LABELS_FA[row.discipline]}`;
  return [
    {
      id: row.id,
      type: "SITE_VISIT",
      title,
      subtitle: `${SITE_VISIT_STATUS_LABELS_FA[row.status]} · ${row.project.code}`,
      description: snippet(row.project.name),
      href: `/admin/site-visits/${row.id}`,
      score: 1,
    },
  ];
}

async function resolveExactAudit(
  actor: Actor,
  q: string,
): Promise<SearchHit[]> {
  if (!canSearchAudit(actor.role) || !isCuid(q)) return [];
  const row = await prisma.auditEvent.findUnique({
    where: { id: q },
    select: {
      id: true,
      summary: true,
      searchText: true,
      module: true,
      entityType: true,
      entityId: true,
      actorName: true,
      metadata: true,
      sensitivity: true,
    },
  });
  if (!row) return [];
  return [
    {
      id: row.id,
      type: "AUDIT_EVENT",
      title: row.summary,
      subtitle: `${AUDIT_MODULE_LABELS_FA[row.module]} · ${row.entityType}`,
      description: snippet(
        row.sensitivity === "SENSITIVE"
          ? row.actorName
          : (row.searchText ?? row.actorName),
      ),
      href: buildAuditHref(row.entityType, row.entityId, row.metadata),
      score: 1,
    },
  ];
}

/**
 * Dedicated exact-identifier resolution BEFORE federated ranking.
 *
 * Existing identifiers only (no invented formats):
 * - Transaction.transactionNumber (`TRX-*`)
 * - PayrollRun.runNumber (`PAY-*`)
 * - EmployeeProfile.employeeNumber
 * - Project.code
 * - Entity cuid `id` for ACL-visible domains
 *
 * Mission / SiteVisit / Company have no MIS-/VIS-/company-code business
 * numbers in schema; cuid remains the only exact key for those types.
 */
export async function resolveExactHits(
  actor: Actor,
  q: string,
  types: SearchEntityType[] | undefined,
  snapshot: LicenseSnapshot,
): Promise<SearchHit[]> {
  const needle = q.trim();
  if (!needle) return [];

  const tasks: Array<Promise<SearchHit[]>> = [];
  const trxLike = /^trx-/i.test(needle);
  const payLike = /^pay-/i.test(needle);
  const cuidLike = isCuid(needle);

  if (
    wantsType(types, "TRANSACTION") &&
    (trxLike || cuidLike) &&
    canSearchType(actor, "TRANSACTION", snapshot)
  ) {
    tasks.push(resolveExactTransaction(actor, needle));
  }
  if (
    wantsType(types, "PAYROLL_RUN") &&
    (payLike || cuidLike) &&
    canSearchType(actor, "PAYROLL_RUN", snapshot)
  ) {
    tasks.push(resolveExactPayrollRun(actor, needle));
  }
  if (
    wantsType(types, "EMPLOYEE") &&
    !trxLike &&
    !payLike &&
    canSearchType(actor, "EMPLOYEE", snapshot)
  ) {
    tasks.push(resolveExactEmployee(actor, needle));
  }
  if (
    wantsType(types, "PROJECT") &&
    !trxLike &&
    !payLike &&
    canSearchType(actor, "PROJECT", snapshot)
  ) {
    tasks.push(resolveExactProject(actor, needle));
  }
  if (wantsType(types, "COMPANY") && cuidLike && canSearchType(actor, "COMPANY", snapshot)) {
    tasks.push(resolveExactCompany(actor, needle));
  }
  if (wantsType(types, "USER") && cuidLike && canSearchType(actor, "USER", snapshot)) {
    tasks.push(resolveExactUser(actor, needle));
  }
  if (wantsType(types, "TICKET") && cuidLike && canSearchType(actor, "TICKET", snapshot)) {
    tasks.push(resolveExactTicket(actor, needle));
  }
  if (wantsType(types, "RECRUITMENT") && cuidLike && canSearchType(actor, "RECRUITMENT", snapshot)) {
    tasks.push(resolveExactRecruitment(actor, needle));
  }
  if (wantsType(types, "MISSION") && cuidLike && canSearchType(actor, "MISSION", snapshot)) {
    tasks.push(resolveExactMission(actor, needle));
  }
  if (wantsType(types, "SITE_VISIT") && cuidLike && canSearchType(actor, "SITE_VISIT", snapshot)) {
    tasks.push(resolveExactSiteVisit(actor, needle));
  }
  if (wantsType(types, "AUDIT_EVENT") && cuidLike && canSearchType(actor, "AUDIT_EVENT", snapshot)) {
    tasks.push(resolveExactAudit(actor, needle));
  }

  if (tasks.length === 0) return [];

  const batches = await Promise.all(
    tasks.map(async (task) => {
      try {
        return await task;
      } catch (error) {
        console.error("[search.exact]", error);
        return [] as SearchHit[];
      }
    }),
  );

  const seen = new Set<string>();
  const exact: SearchHit[] = [];
  for (const hit of batches.flat()) {
    const key = hitKey(hit);
    if (seen.has(key)) continue;
    seen.add(key);
    exact.push({ ...hit, score: 1 });
  }
  return exact;
}

export function dedupeAgainstExact(
  hits: SearchHit[],
  exact: SearchHit[],
): SearchHit[] {
  const exactKeys = new Set(exact.map(hitKey));
  return hits.filter((hit) => !exactKeys.has(hitKey(hit)));
}
