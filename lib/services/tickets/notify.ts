import type { TicketPriority, TicketStatus } from "@prisma/client";

import { TICKET_PRIORITY_LABELS_FA } from "@/lib/constants/tickets";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { kickEmailDispatch } from "@/lib/services/notifications/dispatch/kick";
import {
  recipientIds,
  safeEmitNotification,
} from "@/lib/services/notifications/safe-emit";
import { findActiveOperators } from "@/lib/services/tickets/repository";

const TICKET_STATUS_LABELS_FA: Record<TicketStatus, string> = {
  OPEN: "باز",
  PENDING: "در انتظار",
  CLOSED: "بسته",
};

type TicketNotifyShape = {
  id: string;
  subject: string;
  body?: string;
  priority?: TicketPriority;
  createdById: string;
  assignedToId: string | null;
  departmentId: string;
  department?: { nameFa?: string | null; name?: string | null } | null;
  createdBy?: { name: string | null } | null;
};

function ticketHref(ticketId: string) {
  return `/tickets/${ticketId}`;
}

function ticketVars(ticket: TicketNotifyShape, extra?: Record<string, string>) {
  return {
    ticketId: ticket.id,
    subject: ticket.subject,
    ...extra,
  };
}

function createdTicketVars(ticket: TicketNotifyShape) {
  return {
    ticketId: ticket.id,
    subject: ticket.subject,
    body: ticket.body ?? "",
    priority: ticket.priority
      ? (TICKET_PRIORITY_LABELS_FA[ticket.priority] ?? ticket.priority)
      : "—",
    departmentName:
      ticket.department?.nameFa?.trim() ||
      ticket.department?.name?.trim() ||
      "—",
    creatorName: ticket.createdBy?.name?.trim() || "کاربر",
  };
}

async function recipientsForCreated(ticket: TicketNotifyShape): Promise<string[]> {
  if (ticket.assignedToId) {
    return [ticket.assignedToId];
  }
  const operators = await findActiveOperators(prisma, ticket.departmentId);
  return operators.map((op) => op.userId);
}

export function notifyTicketCreated(ticket: TicketNotifyShape, actor: Actor) {
  void (async () => {
    const recipients = await recipientsForCreated(ticket);
    if (recipients.length === 0) return;

    safeEmitNotification({
      recipientUserIds: recipients,
      eventKey: "TICKET_CREATED",
      vars: createdTicketVars(ticket),
      entityType: "Ticket",
      entityId: ticket.id,
      href: ticketHref(ticket.id),
      actorUserId: actor.id,
      payload: { departmentId: ticket.departmentId },
    });
    kickEmailDispatch();
  })().catch((err) => console.error("[tickets.notify.created]", err));
}

export function notifyTicketAssigned(
  ticket: TicketNotifyShape,
  assigneeId: string,
  actor: Actor,
) {
  const recipients = recipientIds([assigneeId], actor.id);
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "TICKET_ASSIGNED",
    vars: ticketVars(ticket),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    actorUserId: actor.id,
  });
}

export function notifyTicketReassigned(
  ticket: TicketNotifyShape,
  assigneeId: string,
  actor: Actor,
) {
  const recipients = recipientIds([assigneeId], actor.id);
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "TICKET_REASSIGNED",
    vars: ticketVars(ticket),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    actorUserId: actor.id,
  });
}

export function notifyTicketReply(ticket: TicketNotifyShape, actor: Actor) {
  void (async () => {
    const staffRepliedToRequester = actor.id !== ticket.createdById;

    if (staffRepliedToRequester) {
      const [replyAuthor, requester] = await Promise.all([
        prisma.user.findUnique({
          where: { id: actor.id },
          select: { name: true },
        }),
        ticket.createdBy?.name
          ? Promise.resolve({ name: ticket.createdBy.name })
          : prisma.user.findUnique({
              where: { id: ticket.createdById },
              select: { name: true },
            }),
      ]);

      safeEmitNotification({
        recipientUserIds: [ticket.createdById],
        eventKey: "TICKET_STAFF_REPLIED",
        vars: {
          ticketId: ticket.id,
          subject: ticket.subject,
          requesterName: requester?.name?.trim() || "کاربر",
          replyAuthorName: replyAuthor?.name?.trim() || "همکار",
        },
        entityType: "Ticket",
        entityId: ticket.id,
        href: ticketHref(ticket.id),
        actorUserId: actor.id,
      });
    }

    const others = recipientIds(
      [ticket.createdById, ticket.assignedToId],
      actor.id,
    ).filter((id) => !(staffRepliedToRequester && id === ticket.createdById));

    if (others.length > 0) {
      safeEmitNotification({
        recipientUserIds: others,
        eventKey: "TICKET_REPLY",
        vars: ticketVars(ticket),
        entityType: "Ticket",
        entityId: ticket.id,
        href: ticketHref(ticket.id),
        actorUserId: actor.id,
      });
    }

    kickEmailDispatch();
  })().catch((err) => console.error("[tickets.notify.reply]", err));
}

export function notifyTicketStatusChanged(
  ticket: TicketNotifyShape,
  from: TicketStatus,
  to: TicketStatus,
  actor: Actor,
) {
  const recipients = recipientIds(
    [ticket.createdById, ticket.assignedToId],
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "TICKET_STATUS_CHANGED",
    vars: ticketVars(ticket, {
      status: TICKET_STATUS_LABELS_FA[to] ?? to,
      fromStatus: TICKET_STATUS_LABELS_FA[from] ?? from,
    }),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    actorUserId: actor.id,
    payload: { from, to },
  });
}

/**
 * ADR-044 escalation recipients: department manager, else active operators.
 */
export async function resolveSlaEscalationRecipientIds(
  departmentId: string,
): Promise<string[]> {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    select: {
      managerId: true,
      manager: { select: { id: true, isActive: true } },
    },
  });

  if (department?.managerId && department.manager?.isActive) {
    return [department.managerId];
  }

  const operators = await findActiveOperators(prisma, departmentId);
  return operators.map((op) => op.userId);
}

export function notifyTicketSlaAtRisk(
  ticket: TicketNotifyShape,
  recipientUserIds: string[],
) {
  if (recipientUserIds.length === 0) return;

  safeEmitNotification({
    recipientUserIds,
    eventKey: "TICKET_SLA_AT_RISK",
    vars: ticketVars(ticket),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    payload: { departmentId: ticket.departmentId, kind: "at_risk" },
  });
}

export function notifyTicketSlaBreached(
  ticket: TicketNotifyShape,
  recipientUserIds: string[],
) {
  if (recipientUserIds.length === 0) return;

  safeEmitNotification({
    recipientUserIds,
    eventKey: "TICKET_SLA_BREACHED",
    vars: ticketVars(ticket),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    payload: { departmentId: ticket.departmentId, kind: "breached" },
  });
}
