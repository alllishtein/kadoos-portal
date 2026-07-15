import { prisma } from "@/lib/db/prisma";
import {
  canViewTicket,
  type Actor,
} from "@/lib/services/crm/visibility";
import {
  addTicketReplySchema,
  type AddTicketReplyInput,
} from "@/lib/validations/tickets";

import { TicketServiceError } from "./errors";
import { appendComment } from "./events";
import {
  createTicketReplyRecord,
  findTicketById,
} from "./repository";

export async function addTicketReply(
  actor: Actor,
  ticketId: string,
  raw: AddTicketReplyInput,
) {
  const parsed = addTicketReplySchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid reply input", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const ticket = await findTicketById(tx, ticketId);
    if (!ticket) {
      throw new TicketServiceError("Ticket not found", "NOT_FOUND");
    }
    if (!(await canViewTicket(actor, ticket))) {
      throw new TicketServiceError("Forbidden", "FORBIDDEN");
    }

    const reply = await createTicketReplyRecord(tx, {
      ticketId,
      authorId: actor.id,
      body: parsed.data.body,
      attachmentPath: parsed.data.attachmentPath,
      attachmentName: parsed.data.attachmentName,
    });

    await appendComment(tx, {
      ticketId,
      actorId: actor.id,
      replyId: reply.id,
    });

    return findTicketById(tx, ticketId);
  });
}
