import type { Prisma, TicketEventType, TicketStatus } from "@prisma/client";

import {
  createTicketEvent,
  type AppendEventInput,
  type DbClient,
} from "./events.repository";

export async function appendEvent(db: DbClient, input: AppendEventInput) {
  return createTicketEvent(db, input);
}

export async function appendStatusChange(
  db: DbClient,
  input: {
    ticketId: string;
    actorId?: string | null;
    from: TicketStatus;
    to: TicketStatus;
    extraType?: Extract<
      TicketEventType,
      "CLOSED" | "REOPENED" | "RESOLVED"
    >;
  },
) {
  await createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: input.actorId,
    type: "STATUS_CHANGED",
    meta: { from: input.from, to: input.to },
  });

  if (input.extraType) {
    await createTicketEvent(db, {
      ticketId: input.ticketId,
      actorId: input.actorId,
      type: input.extraType,
      meta: { from: input.from, to: input.to },
    });
  }
}

export async function appendAssignment(
  db: DbClient,
  input: {
    ticketId: string;
    actorId?: string | null;
    assignedToId: string | null;
    previousAssignedToId?: string | null;
    isReassign?: boolean;
  },
) {
  const type: TicketEventType = input.isReassign ? "REASSIGNED" : "ASSIGNED";
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: input.actorId,
    type,
    meta: {
      assignedToId: input.assignedToId,
      previousAssignedToId: input.previousAssignedToId ?? null,
    },
  });
}

export async function appendComment(
  db: DbClient,
  input: {
    ticketId: string;
    actorId?: string | null;
    replyId: string;
  },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: input.actorId,
    type: "COMMENT_ADDED",
    meta: { replyId: input.replyId } satisfies Prisma.InputJsonValue,
  });
}

export async function appendCreated(
  db: DbClient,
  input: {
    ticketId: string;
    actorId?: string | null;
    meta?: Prisma.InputJsonValue;
  },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: input.actorId,
    type: "CREATED",
    meta: input.meta,
  });
}

export async function appendDepartmentChanged(
  db: DbClient,
  input: {
    ticketId: string;
    actorId?: string | null;
    fromDepartmentId: string;
    toDepartmentId: string;
  },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: input.actorId,
    type: "DEPARTMENT_CHANGED",
    meta: {
      fromDepartmentId: input.fromDepartmentId,
      toDepartmentId: input.toDepartmentId,
    },
  });
}

export async function appendSlaAtRisk(
  db: DbClient,
  input: { ticketId: string; meta?: Prisma.InputJsonValue },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: null,
    type: "SLA_AT_RISK",
    meta: input.meta,
  });
}

export async function appendSlaBreached(
  db: DbClient,
  input: { ticketId: string; meta?: Prisma.InputJsonValue },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: null,
    type: "SLA_BREACHED",
    meta: input.meta,
  });
}

export async function appendEscalated(
  db: DbClient,
  input: { ticketId: string; meta?: Prisma.InputJsonValue },
) {
  return createTicketEvent(db, {
    ticketId: input.ticketId,
    actorId: null,
    type: "ESCALATED",
    meta: input.meta,
  });
}
