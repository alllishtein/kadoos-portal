import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { appendTransactionEvent } from "./events";
import { FinancialServiceError } from "./errors";
import { assertFinanceAccess } from "./permissions";
import { findTransactionById } from "./repository";
import { transactionNoteSchema } from "@/lib/validations/finance";

export async function addTransactionNote(
  actor: Actor,
  transactionId: string,
  raw: unknown,
) {
  await assertFinanceAccess(actor);
  const parsed = transactionNoteSchema.safeParse(raw);
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid note", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const row = await findTransactionById(tx, transactionId);
    if (!row) throw new FinancialServiceError("Not found", "NOT_FOUND");
    if (row.voidedAt) {
      throw new FinancialServiceError("Transaction is voided", "VOIDED");
    }

    const note = await tx.transactionNote.create({
      data: {
        transactionId,
        authorId: actor.id,
        body: parsed.data.body,
      },
    });

    await appendTransactionEvent(tx, {
      transactionId,
      actorId: actor.id,
      type: "NOTE_ADDED",
      meta: { noteId: note.id },
    });

    return findTransactionById(tx, transactionId);
  });
}

export async function updateTransactionNote(
  actor: Actor,
  transactionId: string,
  noteId: string,
  raw: unknown,
) {
  await assertFinanceAccess(actor);
  const parsed = transactionNoteSchema.safeParse(raw);
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid note", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const row = await findTransactionById(tx, transactionId);
    if (!row) throw new FinancialServiceError("Not found", "NOT_FOUND");
    if (row.voidedAt) {
      throw new FinancialServiceError("Transaction is voided", "VOIDED");
    }

    const note = await tx.transactionNote.findFirst({
      where: { id: noteId, transactionId },
    });
    if (!note) throw new FinancialServiceError("Not found", "NOT_FOUND");

    await tx.transactionNote.update({
      where: { id: noteId },
      data: { body: parsed.data.body },
    });

    await appendTransactionEvent(tx, {
      transactionId,
      actorId: actor.id,
      type: "NOTE_UPDATED",
      meta: { noteId },
    });

    return findTransactionById(tx, transactionId);
  });
}
