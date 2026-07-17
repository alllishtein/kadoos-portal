import { prisma } from "@/lib/db/prisma";
import {
  auditActorName,
  buildAuditSummary,
  type AuditFeedItem,
  type AuditModule,
} from "./dto";

export type AuditSourceFilters = {
  module?: AuditModule;
  actorId?: string;
  from: Date;
  to: Date;
};

export type AuditSourceResult = {
  items: AuditFeedItem[];
  total: number;
};

const actorSelect = { name: true } as const;

function baseWhere(filters: AuditSourceFilters) {
  return {
    createdAt: { gte: filters.from, lte: filters.to },
    ...(filters.actorId ? { actorId: filters.actorId } : {}),
  };
}

async function queryTicketEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.ticketEvent.findMany({
      where,
      select: {
        id: true,
        ticketId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.ticketEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "TICKETS",
      eventType: row.type,
      entityId: row.ticketId,
      entityType: "Ticket",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("Ticket", row.type),
      href: `/tickets/${row.ticketId}`,
    })),
  };
}

async function queryRecruitmentEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.recruitmentEvent.findMany({
      where,
      select: {
        id: true,
        submissionId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.recruitmentEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "RECRUITMENT",
      eventType: row.type,
      entityId: row.submissionId,
      entityType: "CooperationSubmission",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("CooperationSubmission", row.type),
      href: `/admin/recruitment/${row.submissionId}`,
    })),
  };
}

async function queryTransactionEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.transactionEvent.findMany({
      where,
      select: {
        id: true,
        transactionId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.transactionEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "FINANCE",
      eventType: row.type,
      entityId: row.transactionId,
      entityType: "Transaction",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("Transaction", row.type),
      href: `/admin/financial/${row.transactionId}`,
    })),
  };
}

async function queryMissionEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.missionEvent.findMany({
      where,
      select: {
        id: true,
        missionId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.missionEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "OPERATIONS",
      eventType: row.type,
      entityId: row.missionId,
      entityType: "FieldMission",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("FieldMission", row.type),
      href: `/admin/missions/${row.missionId}`,
    })),
  };
}

async function querySiteVisitEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.siteVisitEvent.findMany({
      where,
      select: {
        id: true,
        siteVisitId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.siteVisitEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "OPERATIONS",
      eventType: row.type,
      entityId: row.siteVisitId,
      entityType: "SiteVisit",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("SiteVisit", row.type),
      href: `/admin/site-visits/${row.siteVisitId}`,
    })),
  };
}

async function queryPayrollRunEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.payrollRunEvent.findMany({
      where,
      select: {
        id: true,
        runId: true,
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.payrollRunEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "PAYROLL",
      eventType: row.type,
      entityId: row.runId,
      entityType: "PayrollRun",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("PayrollRun", row.type),
      href: `/admin/payroll/runs/${row.runId}`,
    })),
  };
}

async function queryPayrollAccessEvents(
  filters: AuditSourceFilters,
  take: number,
): Promise<AuditSourceResult> {
  const where = baseWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.payrollAccessEvent.findMany({
      where,
      select: {
        id: true,
        lineId: true,
        line: { select: { runId: true } },
        actorId: true,
        actor: { select: actorSelect },
        type: true,
        createdAt: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take,
    }),
    prisma.payrollAccessEvent.count({ where }),
  ]);

  return {
    total,
    items: rows.map((row) => ({
      id: row.id,
      module: "PAYROLL",
      eventType: row.type,
      entityId: row.lineId,
      entityType: "PayrollLine",
      actorId: row.actorId,
      actorName: auditActorName(row.actorId, row.actor),
      occurredAt: row.createdAt,
      summary: buildAuditSummary("PayrollLine", row.type),
      href: `/admin/payroll/runs/${row.line.runId}`,
    })),
  };
}

export async function queryAuditSources(
  filters: AuditSourceFilters,
  takePerSource: number,
): Promise<AuditSourceResult[]> {
  const tasks: Array<Promise<AuditSourceResult>> = [];

  if (!filters.module || filters.module === "TICKETS") {
    tasks.push(queryTicketEvents(filters, takePerSource));
  }
  if (!filters.module || filters.module === "RECRUITMENT") {
    tasks.push(queryRecruitmentEvents(filters, takePerSource));
  }
  if (!filters.module || filters.module === "FINANCE") {
    tasks.push(queryTransactionEvents(filters, takePerSource));
  }
  if (!filters.module || filters.module === "OPERATIONS") {
    tasks.push(
      queryMissionEvents(filters, takePerSource),
      querySiteVisitEvents(filters, takePerSource),
    );
  }
  if (!filters.module || filters.module === "PAYROLL") {
    tasks.push(
      queryPayrollRunEvents(filters, takePerSource),
      queryPayrollAccessEvents(filters, takePerSource),
    );
  }

  return Promise.all(tasks);
}
