import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { findSubmissionById } from "@/lib/services/recruitment/repository";
import { appendRecruitmentEvent } from "./events";
import { RecruitmentReviewError } from "./errors";
import {
  assertNotArchived,
  assertReviewAdmin,
  canMutateReviewContent,
} from "./permissions";
import {
  noteBodySchema,
  updateNoteSchema,
} from "@/lib/validations/recruitment-review";

export async function addNote(
  actor: Actor,
  submissionId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  if (!(await canMutateReviewContent(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
  const parsed = noteBodySchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid note", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const note = await tx.recruitmentNote.create({
      data: {
        submissionId,
        authorId: actor.id,
        body: parsed.data.body,
      },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "NOTE_ADDED",
      meta: { noteId: note.id },
    });

    return findSubmissionById(tx, submissionId);
  });
}

export async function updateNote(
  actor: Actor,
  submissionId: string,
  noteId: string,
  raw: unknown,
) {
  await assertReviewAdmin(actor);
  if (!(await canMutateReviewContent(actor))) {
    throw new RecruitmentReviewError("Forbidden", "FORBIDDEN");
  }
  const parsed = updateNoteSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentReviewError("Invalid note", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const submission = await findSubmissionById(tx, submissionId);
    if (!submission) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }
    assertNotArchived(submission.status);

    const note = await tx.recruitmentNote.findFirst({
      where: { id: noteId, submissionId },
    });
    if (!note) {
      throw new RecruitmentReviewError("Not found", "NOT_FOUND");
    }

    await tx.recruitmentNote.update({
      where: { id: noteId },
      data: { body: parsed.data.body },
    });

    await appendRecruitmentEvent(tx, {
      submissionId,
      actorId: actor.id,
      type: "NOTE_UPDATED",
      meta: { noteId },
    });

    return findSubmissionById(tx, submissionId);
  });
}
