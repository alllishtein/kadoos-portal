import type {
  Prisma,
  TicketDueAtSource,
  TicketPriority,
  TicketSource,
  TicketStatus,
} from "@prisma/client";

import type { DbClient } from "./events.repository";

export type TicketCreateData = {
  subject: string;
  body: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  dueAt?: Date | null;
  dueAtSource?: TicketDueAtSource | null;
  slaHoursApplied?: number | null;
  source: TicketSource;
  departmentId: string;
  createdById: string;
  assignedToId?: string | null;
  companyId?: string | null;
  cooperationSubmissionId?: string | null;
};

const ticketDetailInclude = {
  department: true,
  createdBy: {
    select: { id: true, name: true, mobile: true, role: true },
  },
  assignedTo: {
    select: { id: true, name: true, mobile: true, role: true },
  },
  company: true,
  cooperationSubmission: {
    select: {
      id: true,
      fullName: true,
      mobile: true,
      discipline: true,
    },
  },
  replies: {
    orderBy: { createdAt: "asc" as const },
    include: {
      author: {
        select: { id: true, name: true, mobile: true, role: true },
      },
    },
  },
  events: {
    orderBy: { createdAt: "asc" as const },
    include: {
      actor: {
        select: { id: true, name: true, mobile: true, role: true },
      },
    },
  },
} satisfies Prisma.TicketInclude;

export async function createTicketRecord(db: DbClient, data: TicketCreateData) {
  return db.ticket.create({
    data: {
      subject: data.subject,
      body: data.body,
      status: data.status ?? "OPEN",
      priority: data.priority ?? "NORMAL",
      dueAt: data.dueAt ?? null,
      dueAtSource: data.dueAtSource ?? null,
      slaHoursApplied: data.slaHoursApplied ?? null,
      source: data.source,
      departmentId: data.departmentId,
      createdById: data.createdById,
      assignedToId: data.assignedToId ?? null,
      companyId: data.companyId ?? null,
      cooperationSubmissionId: data.cooperationSubmissionId ?? null,
    },
  });
}

export async function findTicketById(db: DbClient, id: string) {
  return db.ticket.findUnique({
    where: { id },
    include: ticketDetailInclude,
  });
}

export async function findTickets(
  db: DbClient,
  where: Prisma.TicketWhereInput,
  options?: {
    skip?: number;
    take?: number;
    orderBy?: Prisma.TicketOrderByWithRelationInput | Prisma.TicketOrderByWithRelationInput[];
  },
) {
  return db.ticket.findMany({
    where,
    orderBy: options?.orderBy ?? { createdAt: "desc" },
    skip: options?.skip,
    take: options?.take ?? 50,
    include: {
      department: {
        select: { id: true, slug: true, nameFa: true },
      },
      createdBy: {
        select: { id: true, name: true, mobile: true, role: true },
      },
      assignedTo: {
        select: { id: true, name: true, mobile: true, role: true },
      },
    },
  });
}

export async function updateTicketRecord(
  db: DbClient,
  id: string,
  data: Prisma.TicketUncheckedUpdateInput,
) {
  return db.ticket.update({
    where: { id },
    data,
  });
}

export async function findDepartmentById(db: DbClient, id: string) {
  return db.department.findUnique({ where: { id } });
}

export async function findDepartmentBySlug(db: DbClient, slug: string) {
  return db.department.findUnique({ where: { slug } });
}

export async function findActiveOperators(db: DbClient, departmentId: string) {
  return db.departmentOperator.findMany({
    where: {
      departmentId,
      user: { isActive: true },
    },
    include: {
      user: {
        select: { id: true, name: true, mobile: true, role: true, isActive: true },
      },
    },
    orderBy: { userId: "asc" },
  });
}

export async function updateDepartmentLastAssigned(
  db: DbClient,
  departmentId: string,
  lastAssignedUserId: string | null,
) {
  return db.department.update({
    where: { id: departmentId },
    data: { lastAssignedUserId },
  });
}

export async function createTicketReplyRecord(
  db: DbClient,
  data: {
    ticketId: string;
    authorId: string;
    body: string;
    attachmentPath?: string | null;
    attachmentName?: string | null;
  },
) {
  return db.ticketReply.create({
    data: {
      ticketId: data.ticketId,
      authorId: data.authorId,
      body: data.body,
      attachmentPath: data.attachmentPath ?? null,
      attachmentName: data.attachmentName ?? null,
    },
  });
}

export async function findCooperationSubmissionById(
  db: DbClient,
  id: string,
) {
  return db.cooperationSubmission.findUnique({ where: { id } });
}

export async function findUserDepartmentIds(db: DbClient, userId: string) {
  const rows = await db.departmentOperator.findMany({
    where: { userId },
    select: { departmentId: true },
  });
  return rows.map((row) => row.departmentId);
}

export async function isUserDepartmentOperator(
  db: DbClient,
  departmentId: string,
  userId: string,
) {
  const row = await db.departmentOperator.findUnique({
    where: {
      departmentId_userId: { departmentId, userId },
    },
  });
  return Boolean(row);
}
