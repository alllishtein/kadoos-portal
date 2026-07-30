import type { Discipline, Role } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import {
  createDraft,
  findSubmissionById,
  findUserDraft,
  replaceJoinTables,
  scalarPatchFromInput,
  updateDraftScalars,
} from "@/lib/services/recruitment/repository";
import {
  draftPatchSchema,
  type DraftPatchInput,
} from "@/lib/validations/recruitment";

function assertOwner(actor: Actor, userId: string | null) {
  if (!userId || userId !== actor.id) {
    throw new RecruitmentServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function getOrCreateDraft(
  actor: Actor & { name?: string | null; mobile: string },
  discipline: Discipline,
) {
  const existing = await findUserDraft(prisma, actor.id);
  if (existing) {
    if (existing.discipline !== discipline) {
      // Switch discipline on the same draft while still DRAFT
      await prisma.cooperationSubmission.update({
        where: { id: existing.id },
        data: { discipline },
      });
      await replaceJoinTables(prisma, existing.id, {
        specialties: [],
        softwareSkills: [],
      });
      const refreshed = await findSubmissionById(prisma, existing.id);
      if (!refreshed) {
        throw new RecruitmentServiceError("Not found", "NOT_FOUND");
      }
      return refreshed;
    }
    return existing;
  }

  try {
    return await createDraft(prisma, {
      discipline,
      userId: actor.id,
      fullName: actor.name?.trim() || "بدون نام",
      mobile: actor.mobile,
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") {
      throw new RecruitmentServiceError("Draft already exists", "DRAFT_EXISTS");
    }
    throw error;
  }
}

export async function getOwnedDraft(actor: Actor, submissionId: string) {
  const submission = await findSubmissionById(prisma, submissionId);
  if (!submission) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  assertOwner(actor, submission.userId);
  return submission;
}

export async function saveDraft(
  actor: Actor,
  submissionId: string,
  raw: DraftPatchInput,
) {
  const parsed = draftPatchSchema.safeParse(raw);
  if (!parsed.success) {
    throw new RecruitmentServiceError("Invalid draft patch", "VALIDATION");
  }

  const submission = await findSubmissionById(prisma, submissionId);
  if (!submission) {
    throw new RecruitmentServiceError("Not found", "NOT_FOUND");
  }
  assertOwner(actor, submission.userId);
  if (submission.status !== "DRAFT") {
    throw new RecruitmentServiceError("Submission is immutable", "IMMUTABLE");
  }

  const scalars = scalarPatchFromInput(parsed.data);
  await prisma.$transaction(async (tx) => {
    if (Object.keys(scalars).length > 0) {
      await updateDraftScalars(tx, submissionId, scalars);
    }
    await replaceJoinTables(tx, submissionId, {
      cooperationTypes: parsed.data.cooperationTypes,
      licenseEntries: parsed.data.licenseEntries,
      specialties: parsed.data.specialties,
      softwareSkills: parsed.data.softwareSkills,
    });
  });

  return findSubmissionById(prisma, submissionId);
}

export function canAccessAdminRecruitment(role: Role): boolean {
  return role === "SUPER_ADMIN" || role === "CRM_SUPPORT_AGENT";
}
