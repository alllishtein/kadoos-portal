import type { TicketStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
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
  createdById: string;
  assignedToId: string | null;
  departmentId: string;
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
      vars: ticketVars(ticket),
      entityType: "Ticket",
      entityId: ticket.id,
      href: ticketHref(ticket.id),
      actorUserId: actor.id,
      payload: { departmentId: ticket.departmentId },
    });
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
  const recipients = recipientIds(
    [ticket.createdById, ticket.assignedToId],
    actor.id,
  );
  if (recipients.length === 0) return;

  safeEmitNotification({
    recipientUserIds: recipients,
    eventKey: "TICKET_REPLY",
    vars: ticketVars(ticket),
    entityType: "Ticket",
    entityId: ticket.id,
    href: ticketHref(ticket.id),
    actorUserId: actor.id,
  });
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
